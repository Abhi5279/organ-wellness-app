const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Exercise = require('../models/Exercise');
const Food = require('../models/Food');
const { rankItems } = require('../engine/recommendationEngine');
const { applySafetyFilter } = require('../engine/safetyFilter');
const { allExercises, allFoods } = require('../seed/allSeeds');
const { memoryUsers } = require('./userRoutes');
const { generateExplanation } = require('../services/geminiService');

// Helper to retrieve candidate exercises for targetSystem
async function getCandidateExercises(targetSystem) {
  if (Exercise.db && Exercise.db.readyState === 1) {
    const dbItems = await Exercise.find({ targetSystems: targetSystem }).lean();
    if (dbItems && dbItems.length > 0) return dbItems;
  }
  return allExercises.filter(e => e.targetSystems && e.targetSystems.includes(targetSystem));
}

// Helper to retrieve candidate foods for targetSystem
async function getCandidateFoods(targetSystem) {
  if (Food.db && Food.db.readyState === 1) {
    const dbItems = await Food.find({ targetSystems: targetSystem }).lean();
    if (dbItems && dbItems.length > 0) return dbItems;
  }
  return allFoods.filter(f => f.targetSystems && f.targetSystems.includes(targetSystem));
}

// POST /api/recommendations
// Body: { userId, targetSystem, goal }
router.post('/', async (req, res) => {
  try {
    const { userId, targetSystem, goal } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'Field "userId" is required in request body.' });
    }
    if (!targetSystem) {
      return res.status(400).json({ error: 'Field "targetSystem" is required in request body.' });
    }
    if (!goal) {
      return res.status(400).json({ error: 'Field "goal" is required in request body.' });
    }

    // 1. Locate user profile
    let user = null;
    if (User.db && User.db.readyState === 1) {
      try {
        user = await User.findById(userId).lean();
      } catch (e) {
        // Continue to check in-memory cache
      }
    }
    if (!user && memoryUsers.has(userId)) {
      user = memoryUsers.get(userId);
    }

    if (!user) {
      return res.status(404).json({ error: `User with id "${userId}" not found.` });
    }

    // 2. Fetch candidate items for target organ system
    const candidateExercises = await getCandidateExercises(targetSystem);
    const candidateFoods = await getCandidateFoods(targetSystem);

    // 3. Apply Safety Filter FIRST (exact order specified in prompt)
    const exerciseSafety = applySafetyFilter(candidateExercises, user, 'exercise');
    const foodSafety = applySafetyFilter(candidateFoods, user, 'food');

    // 4. Score and Rank Safe Items using recommendationEngine.js
    const rankedExercises = rankItems(exerciseSafety.safe, user, targetSystem, goal, 'exercise');
    const rankedFoods = rankItems(foodSafety.safe, user, targetSystem, goal, 'food');

    // 5. Generate Gemini explanations concurrently for optimal response latency
    await Promise.all([
      ...rankedExercises.map(async (rec) => {
        rec._id = rec.item._id || 'rec_ex_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
        rec.explanation = await generateExplanation({
          name: rec.item.name,
          targetSystem,
          evidenceSource: rec.item.evidenceSource,
          evidenceLevel: rec.item.evidenceLevel,
          benefits: rec.item.benefits
        });
      }),
      ...rankedFoods.map(async (rec) => {
        rec._id = rec.item._id || 'rec_fd_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
        rec.explanation = await generateExplanation({
          name: rec.item.name,
          targetSystem,
          evidenceSource: rec.item.evidenceSource,
          evidenceLevel: rec.item.evidenceLevel,
          benefits: (rec.item.nutrients || []).join(', ')
        });
      })
    ]);

    // 6. Return structured response
    return res.json({
      targetSystem,
      goal,
      user: {
        id: user._id,
        name: user.name,
        fitnessLevel: user.fitnessLevel || user.activityLevel,
        dietaryPreference: user.dietaryPreference,
        healthConstraints: user.healthConstraints || []
      },
      recommendations: {
        exercises: rankedExercises,
        foods: rankedFoods
      },
      safetyFilter: {
        excludedExercises: exerciseSafety.excluded.map(ex => ({
          name: ex.item.name,
          reason: ex.reason
        })),
        excludedFoods: foodSafety.excluded.map(ex => ({
          name: ex.item.name,
          reason: ex.reason
        }))
      }
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to generate recommendations',
      details: err.message
    });
  }
});

module.exports = router;
