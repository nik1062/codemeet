/**
 * CodeMeet AI — Test Database Guard & Environment Helper (Firebase / Firestore)
 *
 * Safety Rule: Every test setup MUST run against the Firebase Local Emulator
 * (FIRESTORE_EMULATOR_HOST) or a dedicated project ending with "_test" / "-test".
 */

const { initFirebase, getDb } = require('../config/firebase');

const COLLECTIONS = [
  'users',
  'sessions',
  'reports',
  'questions',
  'organizations',
  'notifications',
  'telemetry_events'
];

function assertTestDatabase(uriOrHost = process.env.FIRESTORE_EMULATOR_HOST) {
  const target = uriOrHost || process.env.FIRESTORE_EMULATOR_HOST;
  const projectId = process.env.FIREBASE_PROJECT_ID || '';

  if (typeof target === 'string' && (target.startsWith('mongodb://') || target.startsWith('mongodb+srv://'))) {
    const dbName = target.split('?')[0].split('/').pop() || '';
    if (!dbName.endsWith('_test') && !dbName.endsWith('-test')) {
      throw new Error(
        `\n===============================================================\n` +
        `🚨 FATAL SAFETY GUARD TRIGGERED: TEST DATABASE ABORT!\n` +
        `Tests are strictly forbidden from connecting to non-test databases (${dbName || target}).\n` +
        `===============================================================`
      );
    }
    return;
  }

  if (target) {
    return;
  }

  const base = projectId.trim();
  if (!base.endsWith('_test') && !base.endsWith('-test')) {
    const errorMsg =
      `\n===============================================================\n` +
      `🚨 FATAL SAFETY GUARD TRIGGERED: TEST DATABASE ABORT!\n` +
      `Tests are strictly forbidden from connecting to live Firebase projects.\n` +
      `Set FIRESTORE_EMULATOR_HOST (e.g. 127.0.0.1:8080) or use a *_test / *-test projectId.\n` +
      `===============================================================`;
    throw new Error(errorMsg);
  }
}

async function connectTestDb() {
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
  }
  if (!process.env.FIREBASE_AUTH_EMULATOR_HOST) {
    process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
  }
  if (!process.env.FIREBASE_PROJECT_ID) {
    process.env.FIREBASE_PROJECT_ID = 'codemeet-ai-test';
  }
  assertTestDatabase();
  initFirebase();
  return getDb();
}

async function clearTestDb() {
  assertTestDatabase();
  const db = getDb();
  for (const colName of COLLECTIONS) {
    const snap = await db.collection(colName).get();
    if (snap.empty) continue;
    const batch = db.batch();
    snap.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }
}

async function disconnectTestDb() {
  // Firestore Admin SDK manages connections automatically
}

module.exports = {
  assertTestDatabase,
  connectTestDb,
  clearTestDb,
  disconnectTestDb
};
