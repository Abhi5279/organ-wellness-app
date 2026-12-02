const mongoose = require('mongoose');

const FoodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true }, // e.g. "Whole Grain", "Vegetable", "Protein"
  nutrients: { type: [String], default: [] }, // e.g. ["fiber", "omega-3"]
  dietaryType: {
    type: [String], // e.g. ["Vegetarian", "Vegan", "Any"]
    required: true
  },
  targetSystems: { type: [String], required: true, validate: v => v.length > 0 },
  goals: { type: [String], default: [] },
  restrictions: { type: [String], default: [] }, // e.g. ["kidney-disease-high-potassium"]
  contraindications: { type: [String], default: [] }, // used by the safety filter (same shape as Exercise)
  evidenceSource: { type: String, required: true },
  evidenceLevel: { type: String, enum: ['High', 'Moderate', 'Low'], required: true }
}, { timestamps: true });

module.exports = mongoose.model('Food', FoodSchema);
