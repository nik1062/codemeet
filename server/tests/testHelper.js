/**
 * CodeMeet AI — Test Database Guard & Environment Helper
 * 
 * Safety Rule: Every test setup MUST refuse to run unless MONGO_URI ends with "_test".
 * Tests must NEVER touch or mutate the development database or seed data.
 */

const mongoose = require('mongoose');

const TEST_DB_URI = process.env.TEST_MONGO_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codemeet_ai_test';

function assertTestDatabase(uri = TEST_DB_URI) {
  // Strip trailing query parameters if any (e.g. ?retryWrites=true)
  const baseUri = uri.split('?')[0].replace(/\/+$/, '');
  if (!baseUri.endsWith('_test')) {
    const errorMsg = `\n===============================================================\n` +
      `🚨 FATAL SAFETY GUARD TRIGGERED: TEST DATABASE ABORT!\n` +
      `Tests are strictly forbidden from connecting to non-test databases.\n` +
      `The database URI MUST end with "_test".\n` +
      `Configured URI: ${uri}\n` +
      `Expected suffix: "_test" (e.g. mongodb://127.0.0.1:27017/codemeet_ai_test)\n` +
      `===============================================================`;
    throw new Error(errorMsg);
  }
}

async function connectTestDb(customUri) {
  const uri = customUri || TEST_DB_URI;
  assertTestDatabase(uri);

  // If already connected, ensure it's pointing to the test database
  if (mongoose.connection.readyState !== 0) {
    assertTestDatabase(mongoose.connection._connectionString || mongoose.connection.name);
    return mongoose.connection;
  }

  await mongoose.connect(uri);
  return mongoose.connection;
}

async function clearTestDb() {
  assertTestDatabase(mongoose.connection._connectionString || mongoose.connection.name);
  if (mongoose.connection.readyState !== 0 && mongoose.connection.db) {
    const collections = await mongoose.connection.db.collections();
    for (const collection of collections) {
      await collection.deleteMany({});
    }
  }
}

async function disconnectTestDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  assertTestDatabase,
  connectTestDb,
  clearTestDb,
  disconnectTestDb,
  TEST_DB_URI
};
