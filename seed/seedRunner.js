// Seed Runner Script (Ready for execution once MONGODB_URI is provided in .env)
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Exercise = require('../models/Exercise');
const Food = require('../models/Food');
const { HealthSystem } = require('../models/Other');
const { healthSystems, allExercises, allFoods } = require('./allSeeds');

async function runSeed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[ERROR] MONGODB_URI is missing from .env. Seed aborted.');
    process.exit(1);
  }

  try {
    console.log('[INFO] Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('[INFO] Connected successfully.');

    // Clear existing collections
    console.log('[INFO] Clearing existing seed collections...');
    await HealthSystem.deleteMany({});
    await Exercise.deleteMany({});
    await Food.deleteMany({});

    // Insert Health Systems
    console.log(`[INFO] Inserting ${healthSystems.length} health systems...`);
    await HealthSystem.insertMany(healthSystems);

    // Insert Exercises
    console.log(`[INFO] Inserting ${allExercises.length} exercises across 6 organ systems...`);
    await Exercise.insertMany(allExercises);

    // Insert Foods
    console.log(`[INFO] Inserting ${allFoods.length} foods across 6 organ systems...`);
    await Food.insertMany(allFoods);

    console.log('[SUCCESS] Database seeded successfully.');
  } catch (err) {
    console.error('[ERROR] Seed operation failed:', err);
  } finally {
    await mongoose.disconnect();
    console.log('[INFO] Disconnected from MongoDB.');
  }
}

if (require.main === module) {
  runSeed();
}

module.exports = { runSeed };
