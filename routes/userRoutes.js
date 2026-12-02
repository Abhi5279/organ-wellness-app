const express = require('express');
const router = express.Router();
const User = require('../models/User');

// In-memory store for fallback/testing when MongoDB is not connected
const memoryUsers = new Map();

// POST /api/users - Create a new user profile
router.post('/', async (req, res) => {
  try {
    const {
      name,
      email,
      age,
      gender,
      height,
      weight,
      activityLevel,
      fitnessLevel,
      dietaryPreference,
      exercisePreferences,
      availableTime,
      healthConstraints
    } = req.body;

    if (age === undefined || age === null || isNaN(Number(age)) || Number(age) <= 0) {
      return res.status(400).json({ error: 'Field "age" is required and must be a positive number.' });
    }

    if (!activityLevel || !['Beginner', 'Intermediate', 'Advanced'].includes(activityLevel)) {
      return res.status(400).json({
        error: 'Field "activityLevel" is required and must be "Beginner", "Intermediate", or "Advanced".'
      });
    }

    const userData = {
      name: name ? String(name).trim() : 'Anonymous',
      email: email ? String(email).trim() : undefined,
      age: Number(age),
      gender: gender ? String(gender) : undefined,
      height: height !== undefined ? Number(height) : undefined,
      weight: weight !== undefined ? Number(weight) : undefined,
      activityLevel,
      fitnessLevel: fitnessLevel && ['Beginner', 'Intermediate', 'Advanced'].includes(fitnessLevel)
        ? fitnessLevel
        : activityLevel,
      dietaryPreference: dietaryPreference || 'Any',
      exercisePreferences: Array.isArray(exercisePreferences) ? exercisePreferences : [],
      availableTime: availableTime !== undefined ? Number(availableTime) : 30,
      healthConstraints: Array.isArray(healthConstraints) ? healthConstraints : []
    };

    // If connected to MongoDB, persist via Mongoose
    if (User.db && User.db.readyState === 1) {
      // If email is empty string or empty spaces, delete it so unique sparse index doesn't conflict
      if (userData.email === '') delete userData.email;
      
      const user = new User(userData);
      await user.save();
      return res.status(201).json(user);
    }

    // Otherwise use memory store (for testing/unseeded state)
    const memId = 'mem_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const memUser = {
      _id: memId,
      ...userData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    memoryUsers.set(memId, memUser);
    return res.status(201).json(memUser);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'A profile with this email address already exists.' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: err.message || 'Failed to create user profile' });
  }
});

// PUT /api/users/:id - Update existing user profile
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    if (updateData.email === '' || updateData.email === undefined) {
      delete updateData.email;
    }

    if (User.db && User.db.readyState === 1) {
      const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
      if (updatedUser) return res.json(updatedUser);
    }

    if (memoryUsers.has(id)) {
      const existing = memoryUsers.get(id);
      const updated = { ...existing, ...updateData, updatedAt: new Date().toISOString() };
      memoryUsers.set(id, updated);
      return res.json(updated);
    }

    return res.status(404).json({ error: 'User not found' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'A profile with this email address already exists.' });
    }
    return res.status(500).json({ error: err.message || 'Failed to update user profile' });
  }
});

// GET /api/users/:id - Fetch user profile by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (User.db && User.db.readyState === 1) {
      try {
        const user = await User.findById(id);
        if (user) return res.json(user);
      } catch (e) {
        // Continue to check memory
      }
    }

    if (memoryUsers.has(id)) {
      return res.json(memoryUsers.get(id));
    }

    return res.status(404).json({ error: `User with id "${id}" not found.` });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user', details: err.message });
  }
});

module.exports = { router, memoryUsers };
