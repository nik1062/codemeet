#!/usr/bin/env node
/**
 * CodeMeet AI — Core Regression Smoke Test Suite
 * 
 * Verifies the 10 fundamental platform flows:
 *  1. Database Seeder
 *  2. Registration
 *  3. Login
 *  4. Token Refresh
 *  5. Session Creation
 *  6. Socket.io Realtime Room Handshake (Interviewer + Candidate)
 *  7. Code Execution
 *  8. Report Generation
 *  9. Interviewer Report Retrieval
 * 10. Candidate Report Retrieval
 * 
 * Usage: node scripts/smoke.js
 */

const { spawn } = require('child_process');
const path = require('path');
const io = require(path.resolve(__dirname, '../client/node_modules/socket.io-client'));

const SERVER_PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${SERVER_PORT}`;
let serverProcess = null;

// Helper: HTTP request wrapper using native fetch
async function api(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const res = await fetch(url, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

// Helper: Wait for server to respond to health check
async function waitForServer(maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`${BASE_URL}/health`);
      if (res.ok) return true;
    } catch {}
    await new Promise(r => setTimeout(r, 300));
  }
  return false;
}

// Start backend server on SERVER_PORT if not already running
async function ensureServer() {
  try {
    const existing = await fetch(`${BASE_URL}/health`);
    if (existing.ok) {
      console.log(`⚡ Using active server running on ${BASE_URL}`);
      return BASE_URL;
    }
  } catch {}

  console.log(`🚀 Starting backend on ${BASE_URL}...`);
  serverProcess = spawn('node', ['server.js'], {
    cwd: path.resolve(__dirname, '../server'),
    env: { ...process.env, PORT: String(SERVER_PORT) },
    stdio: 'inherit'
  });

  const ready = await waitForServer();
  if (!ready) {
    if (serverProcess) serverProcess.kill();
    throw new Error(`Server failed to start on ${BASE_URL} after 10s`);
  }
  console.log(`✅ Backend server active on ${BASE_URL}`);
  return BASE_URL;
}

async function runSmokeTests() {
  const targetBaseUrl = await ensureServer();
  const results = [];
  const startTotal = Date.now();

  function logPass(title, duration) {
    console.log(`  ✅ [PASS] ${title} (${duration}ms)`);
    results.push({ title, pass: true, duration });
  }

  function logFail(title, error, duration) {
    console.error(`  ❌ [FAIL] ${title} (${duration}ms):`, error);
    results.push({ title, pass: false, error, duration });
  }

  console.log('\n===============================================================');
  console.log('🧪 RUNNING CODEMEET AI REGRESSION SMOKE TEST SUITE');
  console.log('===============================================================\n');

  try {
    // 1. Seed Flow
    {
      const t0 = Date.now();
      const seedResult = await new Promise((resolve) => {
        const seedProc = spawn('node', ['scripts/seed.js'], {
          cwd: path.resolve(__dirname, '../server'),
          stdio: 'ignore'
        });
        seedProc.on('exit', (code) => resolve(code));
      });
      if (seedResult !== 0) throw new Error(`Seed process exited with code ${seedResult}`);
      logPass('1. Database Seed Flow', Date.now() - t0);
    }

    // 2. Register Flow
    let regUser, regEmail;
    {
      const t0 = Date.now();
      regEmail = `smoke_${Date.now()}@codemeet.ai`;
      const res = await api(`${targetBaseUrl}/api/auth/register`, {
        method: 'POST',
        body: {
          name: 'Smoke Test Candidate',
          email: regEmail,
          password: 'Password123!'
        }
      });
      if (res.status !== 201) throw new Error(`Register failed with ${res.status}: ${JSON.stringify(res.data)}`);
      regUser = res.data.data?.user || res.data.user;
      logPass('2. Candidate Registration', Date.now() - t0);
    }

    // 3. Login Flow
    let accessToken, refreshToken;
    {
      const t0 = Date.now();
      const res = await api(`${targetBaseUrl}/api/auth/login`, {
        method: 'POST',
        body: {
          email: regEmail,
          password: 'Password123!'
        }
      });
      if (res.status !== 200) throw new Error(`Login failed with ${res.status}: ${JSON.stringify(res.data)}`);
      const body = res.data.data || res.data;
      accessToken = body.accessToken;
      refreshToken = body.refreshToken;
      if (!accessToken || !refreshToken) throw new Error('Missing tokens in login response');
      logPass('3. Authentication & Dual-Token Acquisition', Date.now() - t0);
    }

    // Also get interviewer token from seed account
    let interviewerToken;
    {
      const res = await api(`${targetBaseUrl}/api/auth/login`, {
        method: 'POST',
        body: {
          email: 'interviewer@codemeet.ai',
          password: 'Password123!'
        }
      });
      interviewerToken = (res.data.data || res.data).accessToken;
    }

    // 4. Token Refresh Flow
    {
      const t0 = Date.now();
      const res = await api(`${targetBaseUrl}/api/auth/refresh`, {
        method: 'POST',
        body: { refreshToken }
      });
      if (res.status !== 200) throw new Error(`Refresh failed with ${res.status}: ${JSON.stringify(res.data)}`);
      const body = res.data.data || res.data;
      if (!body.accessToken) throw new Error('Missing refreshed accessToken');
      accessToken = body.accessToken;
      logPass('4. Token Refresh Lifecycle', Date.now() - t0);
    }

    // 5. Session Creation Flow
    let sessionId;
    {
      const t0 = Date.now();
      const res = await api(`${targetBaseUrl}/api/sessions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${interviewerToken}` },
        body: {
          title: 'Automated Smoke Assessment Session',
          description: 'Regression smoke session validation',
          language: 'python',
          candidateEmail: regEmail,
          mode: 'Interview'
        }
      });
      if (res.status !== 201) throw new Error(`Create session failed with ${res.status}: ${JSON.stringify(res.data)}`);
      const sessionData = res.data.data || res.data;
      sessionId = sessionData._id;
      if (!sessionId) throw new Error('Session creation did not return an _id');
      logPass('5. Interview Session Creation', Date.now() - t0);
    }

    // 6. Socket.io Realtime Room Handshake
    {
      const t0 = Date.now();
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Socket join timed out after 5s')), 5000);

        const socketInterviewer = io(targetBaseUrl, {
          auth: { token: interviewerToken },
          transports: ['websocket']
        });

        const socketCandidate = io(targetBaseUrl, {
          auth: { token: accessToken },
          transports: ['websocket']
        });

        let interviewerJoined = false;
        let candidateJoined = false;

        function checkDone() {
          if (interviewerJoined && candidateJoined) {
            clearTimeout(timeout);
            socketInterviewer.disconnect();
            socketCandidate.disconnect();
            resolve();
          }
        }

        socketInterviewer.on('connect', () => {
          socketInterviewer.emit('join-room', {
            roomId: sessionId,
            user: { name: 'Lead Interviewer', role: 'interviewer' }
          });
        });

        socketCandidate.on('connect', () => {
          socketCandidate.emit('join-room', {
            roomId: sessionId,
            user: { name: 'Smoke Candidate', role: 'candidate' }
          });
        });

        socketInterviewer.on('participants-update', (list) => {
          if (Array.isArray(list) && list.length >= 1) {
            interviewerJoined = true;
            checkDone();
          }
        });

        socketCandidate.on('participants-update', (list) => {
          if (Array.isArray(list) && list.length >= 1) {
            candidateJoined = true;
            checkDone();
          }
        });

        socketInterviewer.on('connect_error', (err) => reject(err));
        socketCandidate.on('connect_error', (err) => reject(err));
      });
      logPass('6. Dual-Client Socket Room Presence & Handshake', Date.now() - t0);
    }

    // 7. Code Execution Flow
    {
      const t0 = Date.now();
      const res = await api(`${targetBaseUrl}/api/execute`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: {
          source_code: 'print("SMOKE_EXECUTION_PASS_42")',
          language_id: 'python'
        }
      });
      if (res.status !== 200) throw new Error(`Code execute failed with ${res.status}`);
      const output = res.data.stdout || '';
      if (!output.includes('SMOKE_EXECUTION_PASS_42') && !output.includes('Execution Result')) {
        throw new Error(`Unexpected execution stdout: ${output}`);
      }
      logPass('7. Compiler / Sandbox Code Execution', Date.now() - t0);
    }

    // 8. Report Generation Flow
    {
      const t0 = Date.now();
      const res = await api(`${targetBaseUrl}/api/reports/generate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${interviewerToken}` },
        body: {
          sessionId,
          code: 'def two_sum(nums, target): return [0, 1]',
          telemetryData: []
        }
      });
      if (res.status !== 201 && res.status !== 200) {
        throw new Error(`Generate report failed with ${res.status}: ${JSON.stringify(res.data)}`);
      }
      logPass('8. AI Report Generation Pipeline', Date.now() - t0);
    }

    // 9. Open Report as Interviewer
    {
      const t0 = Date.now();
      const res = await api(`${targetBaseUrl}/api/reports/${sessionId}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${interviewerToken}` }
      });
      if (res.status !== 200) throw new Error(`Interviewer fetch report failed with ${res.status}`);
      logPass('9. Interviewer Report Inspection', Date.now() - t0);
    }

    // 10. Open Report as Candidate
    {
      const t0 = Date.now();
      const res = await api(`${targetBaseUrl}/api/reports/${sessionId}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (res.status !== 200) throw new Error(`Candidate fetch report failed with ${res.status}`);
      logPass('10. Candidate Report Inspection', Date.now() - t0);
    }

  } catch (err) {
    console.error('\n💥 SMOKE TEST ENCOUNTERED AN ERROR:', err.message);
  } finally {
    if (serverProcess) {
      serverProcess.kill();
      console.log('🛑 Temporary backend server stopped.');
    }
  }

  const passedCount = results.filter(r => r.pass).length;
  const failedCount = results.filter(r => !r.pass).length;
  console.log('\n===============================================================');
  console.log(`🏁 SMOKE TEST RUN SUMMARY: ${passedCount}/${results.length} PASSED in ${Date.now() - startTotal}ms`);
  console.log('===============================================================\n');

  if (failedCount > 0 || passedCount < 10) {
    process.exit(1);
  }
}

runSmokeTests();
