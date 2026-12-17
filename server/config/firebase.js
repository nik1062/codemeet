const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

let initialized = false;

function initFirebase() {
  if (initialized || admin.apps.length > 0) {
    initialized = true;
    return admin;
  }

  const isEmulator = Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ||
    process.env.FIREBASE_AUTH_EMULATOR_HOST
  );

  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.GCLOUD_PROJECT ||
    (isEmulator ? 'codemeet-ai-test' : undefined);

  // 1. Emulator mode (local dev / automated test suite)
  if (isEmulator) {
    admin.initializeApp({
      projectId: projectId || 'codemeet-ai-test'
    });
    initialized = true;
    return admin;
  }

  // 2. Service account file path (env or default server/serviceAccountKey.json)
  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
    ? path.resolve(process.env.GOOGLE_APPLICATION_CREDENTIALS)
    : path.resolve(__dirname, '..', 'serviceAccountKey.json');

  if (fs.existsSync(keyPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: projectId || serviceAccount.project_id
    });
    initialized = true;
    return admin;
  }

  // 3. Individual environment variables
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      }),
      projectId: process.env.FIREBASE_PROJECT_ID
    });
    initialized = true;
    return admin;
  }

  // 4. Fallback: initialize with projectId if provided (e.g. ADC in Cloud Run/GCP)
  if (projectId) {
    admin.initializeApp({ projectId });
    initialized = true;
    return admin;
  }

  throw new Error(
    'Firebase Admin SDK not configured. Set FIRESTORE_EMULATOR_HOST for local emulator, ' +
    'or provide server/serviceAccountKey.json, GOOGLE_APPLICATION_CREDENTIALS, or FIREBASE_* env vars.'
  );
}

function getDb() {
  initFirebase();
  const db = admin.firestore();
  return db;
}

function getAuth() {
  initFirebase();
  return admin.auth();
}

module.exports = {
  admin,
  initFirebase,
  getDb,
  getAuth
};
