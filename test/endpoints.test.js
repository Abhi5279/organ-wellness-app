// Integration Test Suite for REST Endpoints:
// - POST /api/users
// - GET /api/health-systems
// - POST /api/recommendations
// Run with: node test/endpoints.test.js

const assert = require('assert');
const http = require('http');
const { app } = require('../server');

let server;
let baseUrl;

async function request(path, options = {}) {
  const url = `${baseUrl}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, headers: res.headers, data };
}

async function runTests() {
  console.log('====================================================');
  console.log('  ORGAN WELLNESS APP - REST ENDPOINTS TEST SUITE    ');
  console.log('====================================================\n');

  // Start Express on an ephemeral port
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      console.log(`[TEST HARNESS] Test server listening on ${baseUrl}\n`);
      resolve();
    });
  });

  try {
    // -------------------------------------------------------------
    // Test 1: Health check endpoint
    // -------------------------------------------------------------
    console.log('Test 1: GET /api/health');
    const health = await request('/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');
    console.log('  PASS - Server is healthy and responding.\n');

    // -------------------------------------------------------------
    // Test 2: POST /api/users validation errors
    // -------------------------------------------------------------
    console.log('Test 2: POST /api/users validation errors');
    // 2a. Missing age
    const missingAge = await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ activityLevel: 'Beginner' })
    });
    assert.strictEqual(missingAge.status, 400, 'Missing age must return 400');
    assert.ok(missingAge.data.error.includes('age'), 'Error message specifies age is required');

    // 2b. Invalid activity level
    const invalidActivity = await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ age: 25, activityLevel: 'SuperAthlete' })
    });
    assert.strictEqual(invalidActivity.status, 400, 'Invalid activityLevel must return 400');
    assert.ok(invalidActivity.data.error.includes('activityLevel'));
    console.log('  PASS - Validation properly rejects invalid/missing user inputs.\n');

    // -------------------------------------------------------------
    // Test 3: POST /api/users successful profile creation
    // -------------------------------------------------------------
    console.log('Test 3: POST /api/users successful creation');
    const userPayload = {
      name: 'Sarah Connor',
      email: 'sarah@example.com',
      age: 29,
      gender: 'Female',
      height: 168,
      weight: 62,
      activityLevel: 'Beginner',
      dietaryPreference: 'Vegetarian',
      exercisePreferences: ['walking', 'breathing'],
      availableTime: 30,
      healthConstraints: ['pregnancy']
    };
    const createUser = await request('/api/users', {
      method: 'POST',
      body: JSON.stringify(userPayload)
    });
    assert.strictEqual(createUser.status, 201, 'User creation must return 201');
    assert.ok(createUser.data._id, 'Created user must have an _id');
    assert.strictEqual(createUser.data.name, 'Sarah Connor');
    assert.strictEqual(createUser.data.fitnessLevel, 'Beginner', 'fitnessLevel defaults to activityLevel');
    const pregnantUserId = createUser.data._id;
    console.log(`  PASS - Created user profile with ID: ${pregnantUserId}\n`);

    // -------------------------------------------------------------
    // Test 4: GET /api/users/:id retrieval
    // -------------------------------------------------------------
    console.log('Test 4: GET /api/users/:id retrieval');
    const fetchUser = await request(`/api/users/${pregnantUserId}`);
    assert.strictEqual(fetchUser.status, 200);
    assert.strictEqual(fetchUser.data.name, 'Sarah Connor');

    const nonExistent = await request('/api/users/fake-user-id-999');
    assert.strictEqual(nonExistent.status, 404);
    console.log('  PASS - User retrieval works for existing and non-existent IDs.\n');

    // -------------------------------------------------------------
    // Test 5: GET /api/health-systems
    // -------------------------------------------------------------
    console.log('Test 5: GET /api/health-systems');
    const systemsRes = await request('/api/health-systems');
    assert.strictEqual(systemsRes.status, 200);
    assert.ok(Array.isArray(systemsRes.data), 'Returns an array of systems');
    assert.strictEqual(systemsRes.data.length, 6, 'Exactly 6 organ systems returned');

    const systemKeys = systemsRes.data.map(s => s.key);
    assert.ok(systemKeys.includes('cardiovascular'));
    assert.ok(systemKeys.includes('respiratory'));
    assert.ok(systemKeys.includes('brain/cognitive'));
    assert.ok(systemKeys.includes('liver/metabolic'));
    assert.ok(systemKeys.includes('kidney'));
    assert.ok(systemKeys.includes('bone/musculoskeletal'));
    console.log('  PASS - All 6 organ systems available:', systemKeys.join(', '), '\n');

    // -------------------------------------------------------------
    // Test 6: POST /api/recommendations validation
    // -------------------------------------------------------------
    console.log('Test 6: POST /api/recommendations input validation');
    const missingParams = await request('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify({ userId: pregnantUserId })
    });
    assert.strictEqual(missingParams.status, 400);

    const missingUser = await request('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify({
        userId: 'non-existent-user-id',
        targetSystem: 'cardiovascular',
        goal: 'general-wellness'
      })
    });
    assert.strictEqual(missingUser.status, 404);
    console.log('  PASS - Rejects missing parameters and unknown users.\n');

    // -------------------------------------------------------------
    // Test 7: POST /api/recommendations with safety filter & scoring
    // -------------------------------------------------------------
    console.log('Test 7: POST /api/recommendations for pregnant user (Cardiovascular)');
    const recRes = await request('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify({
        userId: pregnantUserId,
        targetSystem: 'cardiovascular',
        goal: 'general-wellness'
      })
    });
    assert.strictEqual(recRes.status, 200);
    assert.strictEqual(recRes.data.targetSystem, 'cardiovascular');
    assert.strictEqual(recRes.data.goal, 'general-wellness');

    const { exercises, foods } = recRes.data.recommendations;
    const { excludedExercises, excludedFoods } = recRes.data.safetyFilter;

    // Verify pregnancy exclusion
    assert.ok(!exercises.find(e => e.item.name === 'HIIT Sprint Intervals'), 'HIIT must not be in safe recommendations');
    assert.ok(excludedExercises.find(e => e.name === 'HIIT Sprint Intervals'), 'HIIT must be in excludedExercises list');
    console.log('  PASS - Safety filter properly excluded HIIT for pregnancy via API:');
    console.log('         Reason:', excludedExercises.find(e => e.name === 'HIIT Sprint Intervals').reason);

    // Verify top ranked exercise
    assert.strictEqual(exercises[0].item.name, 'Brisk Walking', 'Brisk walking ranks #1 for beginner walker');
    console.log('  PASS - Top ranked exercise:', exercises[0].item.name, `(Score: ${exercises[0].score})`);
    console.log('  PASS - Top ranked food:', foods[0].item.name, `(Score: ${foods[0].score})\n`);

    // -------------------------------------------------------------
    // Test 8: POST /api/recommendations for Asthma user (Respiratory)
    // -------------------------------------------------------------
    console.log('Test 8: POST /api/recommendations for asthmatic user (Respiratory)');
    const asthmaUserRes = await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({
        name: 'David Asthma',
        age: 32,
        activityLevel: 'Beginner',
        exercisePreferences: ['breathing'],
        availableTime: 20,
        healthConstraints: ['asthma']
      })
    });
    const asthmaUserId = asthmaUserRes.data._id;

    const respRec = await request('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify({
        userId: asthmaUserId,
        targetSystem: 'respiratory',
        goal: 'stress-relief'
      })
    });
    assert.strictEqual(respRec.status, 200);
    assert.ok(respRec.data.safetyFilter.excludedExercises.find(e => e.name === 'Cold-Air Outdoor Sprint Intervals'), 'Cold air sprint excluded for asthma');
    assert.strictEqual(respRec.data.recommendations.exercises[0].item.name, 'Diaphragmatic & Pursed-Lip Breathing', 'Breathing ranks #1');
    console.log('  PASS - Asthma contraindication caught via API; Breathing exercise ranked #1\n');

    // -------------------------------------------------------------
    // Test 9: POST /api/recommendations for Kidney user (Kidney)
    // -------------------------------------------------------------
    console.log('Test 9: POST /api/recommendations for kidney-constrained user (Kidney)');
    const kidneyUserRes = await request('/api/users', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Robert Renal',
        age: 55,
        activityLevel: 'Beginner',
        availableTime: 30,
        healthConstraints: ['kidney condition']
      })
    });
    const kidneyUserId = kidneyUserRes.data._id;

    const kidneyRec = await request('/api/recommendations', {
      method: 'POST',
      body: JSON.stringify({
        userId: kidneyUserId,
        targetSystem: 'kidney',
        goal: 'renal-support'
      })
    });
    assert.strictEqual(kidneyRec.status, 200);
    assert.strictEqual(kidneyRec.data.recommendations.foods.length, 3, 'All 3 low-potassium kidney foods safe and returned');
    console.log('  PASS - All 3 kidney foods safely recommended via API:', kidneyRec.data.recommendations.foods.map(f => f.item.name).join(', '));

    // -------------------------------------------------------------
    // Test 10: Auth Endpoints (Register, Login, Me)
    // -------------------------------------------------------------
    console.log('Test 10: Auth endpoints (/api/auth/register, /login, /me)');
    const registerRes = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alex Mercer',
        email: 'alex@example.com',
        password: 'securepassword123',
        age: 28,
        activityLevel: 'Intermediate'
      })
    });
    assert.strictEqual(registerRes.status, 201, 'Register should return 201');
    assert.ok(registerRes.data.token, 'Register response must include JWT token');
    assert.strictEqual(registerRes.data.user.email, 'alex@example.com');
    const authToken = registerRes.data.token;
    console.log('  PASS - Registered user successfully with token.');

    // Login test
    const loginRes = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'alex@example.com',
        password: 'securepassword123'
      })
    });
    assert.strictEqual(loginRes.status, 200, 'Login should return 200');
    assert.ok(loginRes.data.token);
    console.log('  PASS - Logged in user successfully.');

    // Fetch /me
    const meRes = await request('/api/auth/me', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.data.user.email, 'alex@example.com');
    console.log('  PASS - Retrieved profile via JWT token (/me).\n');

    // -------------------------------------------------------------
    // Test 11: History Endpoints (POST, GET, DELETE)
    // -------------------------------------------------------------
    console.log('Test 11: History endpoints (/api/history)');
    const savePlanRes = await request('/api/history', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        title: 'Liver & Kidney Wellness Assessment',
        selectedGoals: ['Liver Support', 'Renal Protection'],
        selectedOrgans: ['Liver', 'Kidney'],
        recommendations: {
          food: [{ name: 'Blueberries', score: 95 }],
          exercise: [{ name: 'Brisk Walking', score: 90 }],
          other: [{ name: 'Hydration 2.5L', score: 100 }]
        }
      })
    });
    assert.strictEqual(savePlanRes.status, 201, 'Saving plan returns 201');
    assert.ok(savePlanRes.data._id, 'History item must have _id');
    const savedPlanId = savePlanRes.data._id;
    console.log('  PASS - Saved history plan:', savePlanRes.data.title);

    // Fetch user history list
    const getHistoryRes = await request('/api/history', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.strictEqual(getHistoryRes.status, 200);
    assert.ok(Array.isArray(getHistoryRes.data));
    assert.strictEqual(getHistoryRes.data.length, 1);
    assert.strictEqual(getHistoryRes.data[0]._id, savedPlanId);
    console.log('  PASS - Retrieved user history plans count:', getHistoryRes.data.length);

    // Delete history plan
    const deleteRes = await request(`/api/history/${savedPlanId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.strictEqual(deleteRes.status, 200);
    console.log('  PASS - Deleted history plan successfully.\n');

    console.log('====================================================');
    console.log('  ALL ENDPOINT & AUTH TESTS PASSED SUCCESSFULLY!    ');
    console.log('====================================================\n');
  } finally {
    if (server) {
      server.close();
    }
  }
}

runTests().catch(err => {
  console.error('[TEST FAILURE]', err);
  if (server) server.close();
  process.exit(1);
});
