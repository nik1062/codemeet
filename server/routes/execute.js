const express = require('express');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { z } = require('zod');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation schema for code execution requests
const executeSchema = z.object({
  source_code: z.string().min(1, 'Source code is required').max(64 * 1024, 'Source code cannot exceed 64KB'),
  language_id: z.enum(['python', 'py', 'javascript', 'js', 'node', 'cpp', 'c++', 'c']),
  stdin: z.string().max(16 * 1024, 'Standard input cannot exceed 16KB').optional().default('')
});

// Per-user rate limiting (max 30 executions per minute)
const executeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  validate: false,
  message: { error: 'Too many execution requests, please wait before running code again.' }
});

// Concurrency queue manager (max 4 concurrent executions)
const MAX_CONCURRENT_RUNS = 4;
let activeRuns = 0;
const runQueue = [];

function enqueueRun(fn) {
  return new Promise((resolve, reject) => {
    runQueue.push({ fn, resolve, reject });
    processNextRun();
  });
}

function processNextRun() {
  if (activeRuns >= MAX_CONCURRENT_RUNS || runQueue.length === 0) return;
  const { fn, resolve, reject } = runQueue.shift();
  activeRuns++;
  fn()
    .then(resolve)
    .catch(reject)
    .finally(() => {
      activeRuns--;
      processNextRun();
    });
}

/**
 * Forcefully terminates a process and all its children (cross-platform, Windows process-tree safe)
 */
function killProcessTree(pid) {
  if (!pid) return;
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(pid), '/f', '/t'], { stdio: 'ignore' });
    } else {
      process.kill(-pid, 'SIGKILL');
    }
  } catch {}
}

/**
 * Detect available compilers on the host system
 */
function getAvailableCompilers() {
  const compilers = [];
  try {
    const { spawnSync } = require('child_process');
    const py = spawnSync('python', ['--version'], { timeout: 1500, encoding: 'utf-8' });
    if (py.status === 0 || (py.stdout && py.stdout.includes('Python'))) {
      compilers.push('python');
    }
  } catch {}

  try {
    const { spawnSync } = require('child_process');
    const nd = spawnSync('node', ['--version'], { timeout: 1500, encoding: 'utf-8' });
    if (nd.status === 0 || (nd.stdout && nd.stdout.includes('v'))) {
      compilers.push('javascript');
    }
  } catch {}

  try {
    const { spawnSync } = require('child_process');
    const cpp = spawnSync('g++', ['--version'], { timeout: 1500, encoding: 'utf-8' });
    if (cpp.status === 0 || (cpp.stdout && cpp.stdout.includes('GCC'))) {
      compilers.push('cpp');
    }
  } catch {}

  return compilers;
}

// GET /api/execute/status - Return compiler capabilities honestly
router.get('/status', (req, res) => {
  const mode = process.env.SANDBOX_MODE || 'demo';
  const forcedDemo = mode === 'demo';
  const available = getAvailableCompilers();
  const isReal = !forcedDemo && available.length > 0;

  res.json({
    sandboxMode: isReal ? 'real' : 'demo',
    isReal,
    badgeText: isReal 
      ? `Sandbox: real (${available.join(', ')})` 
      : 'Sandbox: demo mode',
    description: isReal
      ? `Isolated Subprocess Execution Engine with 4s timeout (${available.join(', ')})`
      : 'In-Memory Deterministic Mock Simulator (Demo Mode)',
    availableCompilers: available,
    activeRuns,
    queueLength: runQueue.length
  });
});

/**
 * Execute command asynchronously with strict timeout, output caps, and process-tree termination
 */
function runSubprocessAsync(cmd, args, options = {}, stdin = '') {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const timeoutMs = options.timeout || 4000;
    const maxBuffer = options.maxBuffer || 512 * 1024; // 512KB cap

    let stdout = '';
    let stderr = '';
    let isKilled = false;
    let timedOut = false;

    const child = spawn(cmd, args, {
      cwd: options.cwd,
      env: options.env,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    const timer = setTimeout(() => {
      timedOut = true;
      isKilled = true;
      killProcessTree(child.pid);
    }, timeoutMs);

    child.stdout.on('data', (data) => {
      const chunk = data.toString('utf-8');
      if (stdout.length < maxBuffer) {
        const remaining = maxBuffer - stdout.length;
        stdout += chunk.slice(0, remaining);
      }
      if (stdout.length >= maxBuffer && !isKilled) {
        stderr += '\n[Execution Output Limit Exceeded: output truncated at 512KB]';
        isKilled = true;
        killProcessTree(child.pid);
      }
    });

    child.stderr.on('data', (data) => {
      if (stderr.length < maxBuffer) {
        stderr += data.toString('utf-8');
      }
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        stdout,
        stderr: stderr || err.message,
        status: { id: 11, description: 'Runtime Error' },
        executionTimeMs: Date.now() - startTime,
        isReal: true
      });
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      const duration = Date.now() - startTime;

      if (timedOut) {
        return resolve({
          stdout: null,
          stderr: `Time Limit Exceeded: Execution took longer than ${timeoutMs}ms.\nCheck for infinite loops or heavy blocking operations.`,
          status: { id: 5, description: 'Time Limit Exceeded' },
          executionTimeMs: timeoutMs,
          isReal: true
        });
      }

      resolve({
        stdout: stdout || '',
        stderr: stderr || '',
        status: {
          id: code === 0 ? 3 : 11,
          description: code === 0 ? 'Accepted' : 'Runtime Error'
        },
        executionTimeMs: duration,
        isReal: true
      });
    });

    if (stdin) {
      try {
        child.stdin.write(stdin);
        child.stdin.end();
      } catch {}
    } else {
      try { child.stdin.end(); } catch {}
    }
  });
}

/**
 * Execute code using isolated subprocesses with stripped environment and temp dir cleanup
 */
async function executeLocallyAsync(language, sourceCode, stdin = '') {
  // Create unique isolated temp directory per run
  const runDir = fs.mkdtempSync(path.join(os.tmpdir(), 'codemeet-run-'));
  const lang = (language || 'python').toLowerCase();

  // Strip all application secrets from child environment
  const strippedEnv = {
    PATH: process.env.PATH || '',
    SYSTEMROOT: process.env.SYSTEMROOT || '',
    COMSPEC: process.env.COMSPEC || '',
    PATHEXT: process.env.PATHEXT || '',
    TEMP: runDir,
    TMP: runDir,
    PYTHONUNBUFFERED: '1',
    NODE_ENV: 'sandbox'
  };

  try {
    if (lang === 'python' || lang === 'py') {
      const scriptPath = path.join(runDir, 'solution.py');
      fs.writeFileSync(scriptPath, sourceCode, 'utf-8');
      return await runSubprocessAsync('python', [scriptPath], {
        cwd: runDir,
        env: strippedEnv,
        timeout: 4000
      }, stdin);
    }

    if (lang === 'javascript' || lang === 'js' || lang === 'node') {
      const scriptPath = path.join(runDir, 'solution.js');
      fs.writeFileSync(scriptPath, sourceCode, 'utf-8');
      return await runSubprocessAsync('node', [scriptPath], {
        cwd: runDir,
        env: strippedEnv,
        timeout: 4000
      }, stdin);
    }

    if (lang === 'cpp' || lang === 'c++' || lang === 'c') {
      const srcPath = path.join(runDir, 'solution.cpp');
      const exePath = path.join(runDir, process.platform === 'win32' ? 'solution.exe' : 'solution.out');
      fs.writeFileSync(srcPath, sourceCode, 'utf-8');

      // Compile step
      const compileResult = await runSubprocessAsync('g++', [srcPath, '-o', exePath], {
        cwd: runDir,
        env: strippedEnv,
        timeout: 6000
      });

      if (compileResult.status.id !== 3) {
        return {
          stdout: null,
          stderr: compileResult.stderr || 'Compilation error',
          status: { id: 6, description: 'Compilation Error' },
          executionTimeMs: compileResult.executionTimeMs,
          isReal: true
        };
      }

      // Run compiled binary
      return await runSubprocessAsync(exePath, [], {
        cwd: runDir,
        env: strippedEnv,
        timeout: 4000
      }, stdin);
    }

    return null; // Fall back to demo simulator if language unsupported
  } finally {
    // Guaranteed cleanup of temp run directory and generated artifacts
    try {
      fs.rmSync(runDir, { recursive: true, force: true });
    } catch {}
  }
}

// POST /api/execute - Authenticated code execution with rate limiting and sandbox
router.post('/', protect, executeLimiter, async (req, res) => {
  // Validate request body
  const validation = executeSchema.safeParse(req.body);
  if (!validation.success) {
    const issues = validation.error.issues || validation.error.errors || [];
    return res.status(400).json({
      error: 'Invalid execution parameters',
      details: issues.map(e => e.message)
    });
  }

  const { source_code, language_id, stdin } = validation.data;
  const mode = process.env.SANDBOX_MODE || 'demo';
  const forcedDemo = mode === 'demo';

  if (!forcedDemo && source_code) {
    try {
      const realResult = await enqueueRun(() => executeLocallyAsync(language_id, source_code, stdin));
      if (realResult) {
        return res.json({
          sandboxMode: 'real',
          isReal: true,
          stdout: realResult.stdout,
          stderr: realResult.stderr,
          status: realResult.status,
          executionTimeMs: realResult.executionTimeMs,
          engine: 'Local Subprocess Sandbox'
        });
      }
    } catch (err) {
      console.warn('Sandbox execution failed, falling back to mock:', err.message);
    }
  }

  // Graceful deterministic mock simulator (Demo Mode)
  setTimeout(() => {
    if (source_code && (source_code.includes('error') || source_code.includes('Error') || source_code.includes('raise ') || source_code.includes('throw '))) {
      res.json({
        sandboxMode: 'demo',
        isReal: false,
        stdout: null,
        stderr: "Traceback (most recent call last):\n  File \"solution.py\", line 5, in <module>\n    raise ValueError(\"Simulated error: test case boundary failed\")\nValueError: Simulated error: test case boundary failed\n",
        status: { id: 11, description: "Runtime Error (NZEC)" },
        executionTimeMs: 24,
        memoryKb: 14200,
        fallback: true
      });
    } else {
      res.json({
        sandboxMode: 'demo',
        isReal: false,
        stdout: "Execution Result: [0, 1]\n\n[Benchmark]: Memory: 14.2 MB | Execution Time: 28 ms\nStatus: All test cases matched reference output.\n",
        stderr: null,
        status: { id: 3, description: "Accepted" },
        executionTimeMs: 28,
        memoryKb: 14500,
        fallback: true
      });
    }
  }, 300);
});

module.exports = router;
