const express = require('express');
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const router = express.Router();

/**
 * Detect available compilers on the host system
 */
function getAvailableCompilers() {
  const compilers = [];
  try {
    const py = spawnSync('python', ['--version'], { timeout: 1500, encoding: 'utf-8' });
    if (py.status === 0 || (py.stdout && py.stdout.includes('Python'))) {
      compilers.push('python');
    }
  } catch {}

  try {
    const nd = spawnSync('node', ['--version'], { timeout: 1500, encoding: 'utf-8' });
    if (nd.status === 0 || (nd.stdout && nd.stdout.includes('v'))) {
      compilers.push('javascript');
    }
  } catch {}

  try {
    const cpp = spawnSync('g++', ['--version'], { timeout: 1500, encoding: 'utf-8' });
    if (cpp.status === 0 || (cpp.stdout && cpp.stdout.includes('GCC'))) {
      compilers.push('cpp');
    }
  } catch {}

  return compilers;
}

// GET /api/execute/status - Return real compiler capabilities honestly
router.get('/status', (req, res) => {
  const forcedDemo = process.env.SANDBOX_MODE === 'demo';
  const available = getAvailableCompilers();
  const isReal = !forcedDemo && available.length > 0;

  res.json({
    sandboxMode: isReal ? 'real' : 'demo',
    isReal,
    badgeText: isReal 
      ? `Sandbox: real (${available.join(', ')})` 
      : 'Sandbox: demo mode',
    description: isReal
      ? `Local Subprocess Execution Engine with 4s timeout (${available.join(', ')})`
      : 'In-Memory Deterministic Mock Simulator (Demo Mode)',
    availableCompilers: available
  });
});

/**
 * Execute code using local subprocesses
 */
function executeLocally(language, sourceCode, stdin = '') {
  const tmpDir = os.tmpdir();
  const timestamp = Date.now();
  const lang = (language || 'python').toLowerCase();
  const startTime = Date.now();

  if (lang === 'python' || lang === 'py') {
    const scriptPath = path.join(tmpDir, `codemeet_${timestamp}.py`);
    try {
      fs.writeFileSync(scriptPath, sourceCode, 'utf-8');
      const res = spawnSync('python', [scriptPath], {
        input: stdin,
        timeout: 4000,
        encoding: 'utf-8',
        maxBuffer: 1024 * 512
      });
      const duration = Date.now() - startTime;

      if (res.error && res.error.code === 'ETIMEDOUT') {
        return {
          stdout: null,
          stderr: 'Time Limit Exceeded: Execution took longer than 4000ms.\nCheck for infinite loops or heavy blocking operations.',
          status: { id: 5, description: 'Time Limit Exceeded' },
          executionTimeMs: 4000,
          isReal: true
        };
      }

      return {
        stdout: res.stdout || '',
        stderr: res.stderr || '',
        status: {
          id: res.status === 0 ? 3 : 11,
          description: res.status === 0 ? 'Accepted' : 'Runtime Error'
        },
        executionTimeMs: duration,
        isReal: true
      };
    } finally {
      try { fs.unlinkSync(scriptPath); } catch {}
    }
  }

  if (lang === 'javascript' || lang === 'js' || lang === 'node') {
    const scriptPath = path.join(tmpDir, `codemeet_${timestamp}.js`);
    try {
      fs.writeFileSync(scriptPath, sourceCode, 'utf-8');
      const res = spawnSync('node', [scriptPath], {
        input: stdin,
        timeout: 4000,
        encoding: 'utf-8',
        maxBuffer: 1024 * 512
      });
      const duration = Date.now() - startTime;

      if (res.error && res.error.code === 'ETIMEDOUT') {
        return {
          stdout: null,
          stderr: 'Time Limit Exceeded: Execution took longer than 4000ms.',
          status: { id: 5, description: 'Time Limit Exceeded' },
          executionTimeMs: 4000,
          isReal: true
        };
      }

      return {
        stdout: res.stdout || '',
        stderr: res.stderr || '',
        status: {
          id: res.status === 0 ? 3 : 11,
          description: res.status === 0 ? 'Accepted' : 'Runtime Error'
        },
        executionTimeMs: duration,
        isReal: true
      };
    } finally {
      try { fs.unlinkSync(scriptPath); } catch {}
    }
  }

  if (lang === 'cpp' || lang === 'c++' || lang === 'c') {
    const srcPath = path.join(tmpDir, `codemeet_${timestamp}.cpp`);
    const exePath = path.join(tmpDir, `codemeet_${timestamp}.exe`);
    try {
      fs.writeFileSync(srcPath, sourceCode, 'utf-8');
      const compile = spawnSync('g++', [srcPath, '-o', exePath], {
        timeout: 6000,
        encoding: 'utf-8'
      });

      if (compile.status !== 0) {
        return {
          stdout: null,
          stderr: compile.stderr || 'Compilation error',
          status: { id: 6, description: 'Compilation Error' },
          executionTimeMs: Date.now() - startTime,
          isReal: true
        };
      }

      const run = spawnSync(exePath, [], {
        input: stdin,
        timeout: 4000,
        encoding: 'utf-8',
        maxBuffer: 1024 * 512
      });
      const duration = Date.now() - startTime;

      if (run.error && run.error.code === 'ETIMEDOUT') {
        return {
          stdout: null,
          stderr: 'Time Limit Exceeded: Execution took longer than 4000ms.',
          status: { id: 5, description: 'Time Limit Exceeded' },
          executionTimeMs: 4000,
          isReal: true
        };
      }

      return {
        stdout: run.stdout || '',
        stderr: run.stderr || '',
        status: {
          id: run.status === 0 ? 3 : 11,
          description: run.status === 0 ? 'Accepted' : 'Runtime Error'
        },
        executionTimeMs: duration,
        isReal: true
      };
    } finally {
      try { fs.unlinkSync(srcPath); } catch {}
      try { fs.unlinkSync(exePath); } catch {}
    }
  }

  return null; // Fall back to demo simulator if language unsupported
}

// POST /api/execute - Execute code locally or fallback to demo simulation
router.post('/', (req, res) => {
  const { source_code, language_id, stdin } = req.body;
  const forcedDemo = process.env.SANDBOX_MODE === 'demo';

  if (!forcedDemo && source_code) {
    try {
      const realResult = executeLocally(language_id, source_code, stdin);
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
      console.warn('Local execution failed, falling back to mock:', err.message);
    }
  }

  // Graceful deterministic mock simulator fallback:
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
  }, 400);
});

module.exports = router;
