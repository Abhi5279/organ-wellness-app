// Run with: node test/scoring.test.js
// Plain assertion test suite verifying recommendation scoring and safety filters across all 6 organ systems.

const assert = require('assert');
const { rankItems, scoreItem } = require('../engine/recommendationEngine');
const { applySafetyFilter } = require('../engine/safetyFilter');

// Seeds
const cardioSeed = require('../seed/cardiovascularSeed');
const respSeed = require('../seed/respiratorySeed');
const brainSeed = require('../seed/brainCognitiveSeed');
const liverSeed = require('../seed/liverMetabolicSeed');
const kidneySeed = require('../seed/kidneySeed');
const boneSeed = require('../seed/boneMusculoskeletalSeed');
const { allFoods, allExercises } = require('../seed/allSeeds');

console.log('====================================================');
console.log('  ORGAN WELLNESS APP - 6-SYSTEM SCORING TEST SUITE  ');
console.log('====================================================\n');

// -------------------------------------------------------------
// TEST 1 (Cardiovascular): Baseline Beginner Preference
// -------------------------------------------------------------
console.log('Test 1: Beginner walker should rank Brisk Walking above HIIT (Cardiovascular)');
const beginnerUser = {
  age: 22,
  activityLevel: 'Beginner',
  fitnessLevel: 'Beginner',
  dietaryPreference: 'Vegetarian',
  exercisePreferences: ['walking', 'cycling'],
  availableTime: 30,
  healthConstraints: []
};
const ranked1 = rankItems(cardioSeed.exercises, beginnerUser, 'cardiovascular', 'general-wellness', 'exercise');
assert.strictEqual(ranked1[0].item.name, 'Brisk Walking', 'Brisk Walking should rank #1 for a beginner');
assert.ok(
  ranked1.findIndex(r => r.item.name === 'HIIT Sprint Intervals') >
  ranked1.findIndex(r => r.item.name === 'Brisk Walking'),
  'HIIT should rank below Brisk Walking for a beginner'
);
console.log('  PASS -', ranked1.map(r => `${r.item.name}: ${r.score}`).join(' | '));

// -------------------------------------------------------------
// TEST 2 (Cardiovascular): Hard Rule - Pregnancy
// -------------------------------------------------------------
console.log('\nTest 2: Safety filter must exclude HIIT for a pregnant user (Cardiovascular)');
const pregnantUser = { ...beginnerUser, healthConstraints: ['pregnancy'] };
const { safe: safePreg, excluded: exclPreg } = applySafetyFilter(cardioSeed.exercises, pregnantUser, 'exercise');
assert.ok(!safePreg.find(e => e.name === 'HIIT Sprint Intervals'), 'HIIT must be excluded for pregnancy');
assert.ok(exclPreg.find(e => e.item.name === 'HIIT Sprint Intervals'), 'HIIT must appear in excluded list with a reason');
console.log('  PASS - excluded:', exclPreg.map(e => `${e.item.name} (${e.reason})`).join('; '));

// -------------------------------------------------------------
// TEST 3 (Cardiovascular): Kidney condition excludes high-potassium spinach
// -------------------------------------------------------------
console.log('\nTest 3: Kidney-constrained user should not get high-potassium spinach (Cardiovascular)');
const kidneyUserBaseline = { ...beginnerUser, healthConstraints: ['kidney condition'] };
const foodResultCardio = applySafetyFilter(cardioSeed.foods, kidneyUserBaseline, 'food');
assert.ok(!foodResultCardio.safe.find(f => f.name === 'Leafy Greens (Spinach)'), 'Spinach must be excluded for kidney condition');
console.log('  PASS - excluded:', foodResultCardio.excluded.map(e => `${e.item.name} (${e.reason})`).join('; '));

// -------------------------------------------------------------
// TEST 4 (Cardiovascular): Advanced User Scoring Differentiation
// -------------------------------------------------------------
console.log('\nTest 4: Advanced user with high available time should rank HIIT higher than a beginner would');
const advancedUser = {
  age: 30,
  activityLevel: 'Advanced',
  fitnessLevel: 'Advanced',
  dietaryPreference: 'Any',
  exercisePreferences: ['running'],
  availableTime: 45,
  healthConstraints: []
};
const ranked2 = rankItems(cardioSeed.exercises, advancedUser, 'cardiovascular', 'improve-fitness', 'exercise');
const hiitRankForAdvanced = ranked2.findIndex(r => r.item.name === 'HIIT Sprint Intervals');
const hiitRankForBeginner = ranked1.findIndex(r => r.item.name === 'HIIT Sprint Intervals');
assert.ok(hiitRankForAdvanced < hiitRankForBeginner, 'HIIT should rank relatively higher for an advanced user than a beginner');
console.log('  PASS -', ranked2.map(r => `${r.item.name}: ${r.score}`).join(' | '));

// -------------------------------------------------------------
// TEST 5 (Respiratory): Breathing Exercise Ranking & Asthma Safety
// -------------------------------------------------------------
console.log('\nTest 5: Respiratory system - Breathing exercises rank top for stress relief; cold-air sprints excluded for asthma');
const respUser = {
  age: 35,
  activityLevel: 'Beginner',
  fitnessLevel: 'Beginner',
  dietaryPreference: 'Any',
  exercisePreferences: ['breathing', 'relaxation'],
  availableTime: 20,
  healthConstraints: ['asthma']
};
// 5a. Safety filter verification: cold-air sprint intervals contraindicated for asthma
const respSafety = applySafetyFilter(respSeed.exercises, respUser, 'exercise');
assert.ok(respSafety.safe.find(e => e.name === 'Diaphragmatic & Pursed-Lip Breathing'), 'Diaphragmatic breathing is safe for asthma');
assert.ok(respSafety.safe.find(e => e.name === 'Indoor Stationary Cycling (Controlled Environment)'), 'Indoor controlled cycling is safe for asthma');
assert.ok(!respSafety.safe.find(e => e.name === 'Cold-Air Outdoor Sprint Intervals'), 'Cold-air sprint intervals must be excluded for asthma');
assert.ok(respSafety.excluded.find(e => e.item.name === 'Cold-Air Outdoor Sprint Intervals'), 'Cold-air sprint appears in excluded list');

// 5b. Recommendation scoring: Diaphragmatic breathing should rank #1 for stress-relief goal
const rankedResp = rankItems(respSafety.safe, respUser, 'respiratory', 'stress-relief', 'exercise');
assert.strictEqual(rankedResp[0].item.name, 'Diaphragmatic & Pursed-Lip Breathing', 'Breathing exercise ranks #1 for stress relief');
console.log('  PASS - excluded:', respSafety.excluded.map(e => `${e.item.name} (${e.reason})`).join('; '));
console.log('  PASS - ranked safe exercises:', rankedResp.map(r => `${r.item.name}: ${r.score}`).join(' | '));

// -------------------------------------------------------------
// TEST 6 (Brain / Cognitive): Cognitive Vitality Goal & Concussion Safety
// -------------------------------------------------------------
console.log('\nTest 6: Brain/Cognitive - Cognitive goal matches coordination & blueberries; sprint circuit excluded for concussion');
const brainUser = {
  age: 40,
  activityLevel: 'Intermediate',
  fitnessLevel: 'Intermediate',
  dietaryPreference: 'Pescatarian',
  exercisePreferences: ['dance', 'coordination'],
  availableTime: 40,
  healthConstraints: ['concussion']
};
// 6a. Concussion constraint excludes high-intensity sprint circuit
const brainSafety = applySafetyFilter(brainSeed.exercises, brainUser, 'exercise');
assert.ok(!brainSafety.safe.find(e => e.name === 'High-Intensity Sprint Circuit'), 'Sprint circuit excluded for concussion history');
assert.ok(brainSafety.safe.find(e => e.name === 'Coordination Dance & Agility Movement'), 'Coordination dance is safe');

// 6b. Coordination dance ranks top for cognitive-vitality
const rankedBrain = rankItems(brainSafety.safe, brainUser, 'brain/cognitive', 'cognitive-vitality', 'exercise');
assert.strictEqual(rankedBrain[0].item.name, 'Coordination Dance & Agility Movement', 'Coordination dance ranks #1 for intermediate dancer');

// 6c. Food ranking for cognitive vitality
const brainFoodSafety = applySafetyFilter(brainSeed.foods, brainUser, 'food');
const rankedBrainFoods = rankItems(brainFoodSafety.safe, brainUser, 'brain/cognitive', 'cognitive-vitality', 'food');
assert.ok(rankedBrainFoods.length > 0, 'Brain foods scored successfully');
assert.ok(rankedBrainFoods.some(f => f.item.name === 'Wild Blueberries'), 'Blueberries present in brain recommendations');
console.log('  PASS - excluded exercise:', brainSafety.excluded.map(e => `${e.item.name} (${e.reason})`).join('; '));
console.log('  PASS - top brain food:', `${rankedBrainFoods[0].item.name} (${rankedBrainFoods[0].score})`);

// -------------------------------------------------------------
// TEST 7 (Liver / Metabolic): Resistance Training Ranking & Cirrhosis Safety
// -------------------------------------------------------------
console.log('\nTest 7: Liver/Metabolic - Resistance training ranks top; cirrhosis excludes vigorous circuit & raw sprouts');
const liverUser = {
  age: 48,
  activityLevel: 'Intermediate',
  fitnessLevel: 'Intermediate',
  dietaryPreference: 'Any',
  exercisePreferences: ['strength', 'weights'],
  availableTime: 45,
  healthConstraints: ['cirrhosis']
};
// 7a. Cirrhosis excludes vigorous metabolic circuit
const liverExerciseSafety = applySafetyFilter(liverSeed.exercises, liverUser, 'exercise');
assert.ok(!liverExerciseSafety.safe.find(e => e.name === 'Vigorous Metabolic Circuit'), 'Vigorous circuit excluded for cirrhosis');
assert.ok(liverExerciseSafety.safe.find(e => e.name === 'Total-Body Resistance Training'), 'Resistance training safe');

// 7b. Cirrhosis excludes raw broccoli sprouts (bacterial infection risk)
const liverFoodSafety = applySafetyFilter(liverSeed.foods, liverUser, 'food');
assert.ok(!liverFoodSafety.safe.find(f => f.name === 'Raw Broccoli Sprouts'), 'Raw sprouts excluded for cirrhosis');
assert.ok(liverFoodSafety.safe.find(f => f.name === 'Steamed Cruciferous Vegetables (Broccoli & Brussels Sprouts)'), 'Steamed cruciferous safe');

// 7c. Resistance training ranks top for metabolic health
const rankedLiverExercises = rankItems(liverExerciseSafety.safe, liverUser, 'liver/metabolic', 'metabolic-health', 'exercise');
assert.strictEqual(rankedLiverExercises[0].item.name, 'Total-Body Resistance Training', 'Resistance training ranks #1 for metabolic health');
console.log('  PASS - excluded:', [
  ...liverExerciseSafety.excluded.map(e => `${e.item.name} (${e.reason})`),
  ...liverFoodSafety.excluded.map(e => `${e.item.name} (${e.reason})`)
].join('; '));
console.log('  PASS - ranked exercises:', rankedLiverExercises.map(r => `${r.item.name}: ${r.score}`).join(' | '));

// -------------------------------------------------------------
// TEST 8 (Kidney - Amendment 2): 3 Kidney Foods Pass & Rank, Spinach Excluded
// -------------------------------------------------------------
console.log('\nTest 8: Kidney System - 3 kidney foods pass and rank for kidney condition user, high-potassium spinach excluded');
const kidneyUser = {
  age: 52,
  activityLevel: 'Beginner',
  fitnessLevel: 'Beginner',
  dietaryPreference: 'Any',
  exercisePreferences: ['walking'],
  availableTime: 30,
  healthConstraints: ['kidney condition']
};

// Combine the 3 kidney-specific foods with high-potassium spinach
const spinach = cardioSeed.foods.find(f => f.name === 'Leafy Greens (Spinach)');
const combinedKidneyTestFoods = [...kidneySeed.foods, spinach];

const kidneyFilterResult = applySafetyFilter(combinedKidneyTestFoods, kidneyUser, 'food');

// Verification: exactly the 3 kidney foods are safe
assert.strictEqual(kidneyFilterResult.safe.length, 3, 'All 3 kidney foods must pass safety filter');
assert.ok(kidneyFilterResult.safe.find(f => f.name === 'Red Bell Pepper'), 'Red Bell Pepper must pass');
assert.ok(kidneyFilterResult.safe.find(f => f.name === 'Steamed Cauliflower'), 'Steamed Cauliflower must pass');
assert.ok(kidneyFilterResult.safe.find(f => f.name === 'Fresh Whole Cranberries'), 'Fresh Whole Cranberries must pass');

// Verification: spinach is excluded
assert.ok(!kidneyFilterResult.safe.find(f => f.name === 'Leafy Greens (Spinach)'), 'Spinach must be excluded');
assert.ok(kidneyFilterResult.excluded.find(f => f.item.name === 'Leafy Greens (Spinach)'), 'Spinach in excluded list');

// Verification: the 3 kidney foods rank properly for the user
const rankedKidneyFoods = rankItems(kidneyFilterResult.safe, kidneyUser, 'kidney', 'renal-support', 'food');
assert.strictEqual(rankedKidneyFoods.length, 3, 'All 3 kidney foods successfully scored and ranked');
assert.ok(rankedKidneyFoods[0].score > 0, 'Top kidney food receives valid score');
console.log('  PASS - safe & ranked kidney foods:', rankedKidneyFoods.map(r => `${r.item.name}: ${r.score}`).join(' | '));
console.log('  PASS - excluded high-potassium food:', kidneyFilterResult.excluded.map(e => `${e.item.name} (${e.reason})`).join('; '));

// -------------------------------------------------------------
// TEST 9 (Bone / Musculoskeletal): Weight-Bearing Ranking & Joint Safety
// -------------------------------------------------------------
console.log('\nTest 9: Bone/Musculoskeletal - Weight-bearing ranks top; knee injury excludes plyometrics');
const boneUser = {
  age: 60,
  activityLevel: 'Beginner',
  fitnessLevel: 'Beginner',
  dietaryPreference: 'Any',
  exercisePreferences: ['walking'],
  availableTime: 30,
  healthConstraints: ['knee injury']
};

// 9a. Knee injury excludes plyometric jumping
const boneSafety = applySafetyFilter(boneSeed.exercises, boneUser, 'exercise');
assert.ok(!boneSafety.safe.find(e => e.name === 'High-Impact Plyometric Jump Training'), 'Plyometrics excluded for knee injury');
assert.ok(boneSafety.safe.find(e => e.name === 'Weight-Bearing Brisk Walking'), 'Weight-bearing walking is safe');

// 9b. Weight-bearing walking ranks #1 for beginner with bone-density goal
const rankedBoneExercises = rankItems(boneSafety.safe, boneUser, 'bone/musculoskeletal', 'bone-density', 'exercise');
assert.strictEqual(rankedBoneExercises[0].item.name, 'Weight-Bearing Brisk Walking', 'Walking ranks #1 for beginner bone density');
console.log('  PASS - excluded:', boneSafety.excluded.map(e => `${e.item.name} (${e.reason})`).join('; '));
console.log('  PASS - ranked bone exercises:', rankedBoneExercises.map(r => `${r.item.name}: ${r.score}`).join(' | '));

// -------------------------------------------------------------
// TEST 10 (Allergen & Condition Contraindications - Amendment 5)
// -------------------------------------------------------------
console.log('\nTest 10: Allergen & condition contraindications across food inventory');

// 10a. Fish allergy
const fishAllergyUser = { ...beginnerUser, healthConstraints: ['fish allergy'] };
const fishResult = applySafetyFilter(allFoods, fishAllergyUser, 'food');
assert.ok(!fishResult.safe.find(f => f.name === 'Wild Atlantic Salmon'), 'Wild Atlantic Salmon excluded for fish allergy');
assert.ok(!fishResult.safe.find(f => f.name === 'Canned Sardines with Bones'), 'Sardines excluded for fish allergy');
console.log('  PASS - fish allergy correctly excluded Salmon and Sardines');

// 10b. Tree nut allergy
const nutAllergyUser = { ...beginnerUser, healthConstraints: ['tree nut allergy'] };
const nutResult = applySafetyFilter(allFoods, nutAllergyUser, 'food');
assert.ok(!nutResult.safe.find(f => f.name === 'English Walnuts'), 'English Walnuts excluded for tree nut allergy');
console.log('  PASS - tree nut allergy correctly excluded English Walnuts');

// 10c. Sesame allergy
const sesameAllergyUser = { ...beginnerUser, healthConstraints: ['sesame allergy'] };
const sesameResult = applySafetyFilter(allFoods, sesameAllergyUser, 'food');
assert.ok(!sesameResult.safe.find(f => f.name === 'Whole Roasted Sesame Seeds & Tahini'), 'Sesame seeds excluded for sesame allergy');
console.log('  PASS - sesame allergy correctly excluded Sesame Seeds & Tahini');

// 10d. Soy allergy
const soyAllergyUser = { ...beginnerUser, healthConstraints: ['soy allergy'] };
const soyResult = applySafetyFilter(allFoods, soyAllergyUser, 'food');
assert.ok(!soyResult.safe.find(f => f.name === 'Fortified Soy Milk & Tofu (Calcium-Set)'), 'Soy/Tofu excluded for soy allergy');
console.log('  PASS - soy allergy correctly excluded Soy Milk & Tofu');

// 10e. Sardines & Soy for CKD
const ckdUser = { ...beginnerUser, healthConstraints: ['chronic kidney disease'] };
const ckdResult = applySafetyFilter(allFoods, ckdUser, 'food');
assert.ok(!ckdResult.safe.find(f => f.name === 'Canned Sardines with Bones'), 'Sardines excluded for CKD');
assert.ok(!ckdResult.safe.find(f => f.name === 'Fortified Soy Milk & Tofu (Calcium-Set)'), 'Soy excluded for CKD');
console.log('  PASS - chronic kidney disease correctly excluded Sardines and Soy Milk/Tofu');

// 10f. Cranberries for Kidney Stones
const stoneUser = { ...beginnerUser, healthConstraints: ['kidney stones'] };
const stoneResult = applySafetyFilter(allFoods, stoneUser, 'food');
assert.ok(!stoneResult.safe.find(f => f.name === 'Fresh Whole Cranberries'), 'Cranberries excluded for kidney stones');
console.log('  PASS - kidney stones correctly excluded Fresh Whole Cranberries');

console.log('\n====================================================');
console.log('  ALL 10 TESTS PASSED SUCCESSFULLY!                 ');
console.log('====================================================\n');
