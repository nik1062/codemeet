const test = require('node:test');
const assert = require('node:assert/strict');
const { assertTestDatabase } = require('./testHelper');

test('Test Database Guard - Safety Enforcement', async (t) => {
  await t.test('allows database URIs ending in _test', () => {
    assert.doesNotThrow(() => {
      assertTestDatabase('mongodb://127.0.0.1:27017/codemeet_ai_test');
    });
    assert.doesNotThrow(() => {
      assertTestDatabase('mongodb://localhost:27017/my_app_test?retryWrites=true');
    });
  });

  await t.test('strictly refuses non-test database URIs (e.g. dev or prod)', () => {
    assert.throws(
      () => {
        assertTestDatabase('mongodb://127.0.0.1:27017/codemeet_ai');
      },
      /FATAL SAFETY GUARD TRIGGERED/
    );

    assert.throws(
      () => {
        assertTestDatabase('mongodb+srv://cluster.mongodb.net/production');
      },
      /FATAL SAFETY GUARD TRIGGERED/
    );
  });
});
