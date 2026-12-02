const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String },
  email: { type: String, unique: true, sparse: true },
  passwordHash: { type: String }, // only if you add auth

  age: { type: Number, required: true },
  gender: { type: String },
  height: { type: Number }, // cm
  weight: { type: Number }, // kg
  activityLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  fitnessLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'] }, // defaults to activityLevel if unset
  dietaryPreference: { type: String, default: 'Any' }, // e.g. "Vegetarian", "Vegan", "Any"
  exercisePreferences: { type: [String], default: [] }, // e.g. ["walking", "cycling"]
  availableTime: { type: Number, default: 30 }, // minutes/day
  healthConstraints: { type: [String], default: [] } // e.g. ["pregnancy", "knee injury", "hypertension"]
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
