const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true }, // e.g. "Aerobic", "Strength", "Flexibility"
  targetSystems: {
    type: [String], // e.g. ["cardiovascular", "metabolic"] - FIRST entry = primary system
    required: true,
    validate: v => v.length > 0
  },
  goals: { type: [String], default: [] }, // e.g. ["general-wellness", "improve-fitness"]
  intensity: { type: String, enum: ['Low', 'Moderate', 'High'], required: true },
  duration: { type: Number, required: true }, // minutes, typical session length
  frequency: { type: String }, // e.g. "3-5x/week"
  fitnessLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  preferenceTags: { type: [String], default: [] }, // e.g. ["walking", "outdoor"]
  benefits: { type: String },
  contraindications: { type: [String], default: [] }, // e.g. ["pregnancy", "knee injury"]
  evidenceSource: { type: String, required: true },
  evidenceLevel: { type: String, enum: ['High', 'Moderate', 'Low'], required: true }
}, { timestamps: true });

module.exports = mongoose.model('Exercise', ExerciseSchema);
