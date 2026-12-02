const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  selectedGoals: { type: [String], default: [] },
  selectedOrgans: { type: [String], default: [] },
  userProfileSnapshot: {
    age: Number,
    gender: String,
    activityLevel: String,
    fitnessLevel: String,
    dietaryPreference: String,
    healthConstraints: [String],
    availableTime: Number
  },
  recommendations: {
    food: { type: Array, default: [] },
    exercise: { type: Array, default: [] },
    other: { type: Array, default: [] }
  },
  safetyAudit: {
    warnings: { type: Array, default: [] },
    hasContraindications: { type: Boolean, default: false }
  }
}, { timestamps: true });

module.exports = mongoose.model('History', HistorySchema);
