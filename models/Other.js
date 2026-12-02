const mongoose = require('mongoose');

const HealthSystemSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, // e.g. "cardiovascular"
  name: { type: String, required: true },              // e.g. "Cardiovascular System"
  description: { type: String },
  availableGoals: { type: [String], default: [] }       // e.g. ["general-wellness", "improve-fitness"]
});

const RecommendationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetSystem: { type: String, required: true },
  goal: { type: String, required: true },
  recommendationType: { type: String, enum: ['exercise', 'food', 'lifestyle'], required: true },
  itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
  itemName: { type: String, required: true },
  score: { type: Number, required: true },
  scoreBreakdown: { type: Object }, // organRelevance, goalMatch, userCompatibility, preferenceMatch, evidenceStrength
  explanation: { type: String },     // Gemini-generated natural-language text
  evidenceLevel: { type: String },
  source: { type: String }
}, { timestamps: true });

const InteractionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recommendationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recommendation', required: true },
  viewed: { type: Boolean, default: false },
  accepted: { type: Boolean, default: false },
  completed: { type: Boolean, default: false },
  feedback: { type: String }
}, { timestamps: true });

module.exports = {
  HealthSystem: mongoose.model('HealthSystem', HealthSystemSchema),
  Recommendation: mongoose.model('Recommendation', RecommendationSchema),
  Interaction: mongoose.model('Interaction', InteractionSchema)
};
