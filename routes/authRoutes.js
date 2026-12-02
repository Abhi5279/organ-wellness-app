const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { memoryUsers } = require('./userRoutes');
const { JWT_SECRET, requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Helper to sanitize user object (remove passwordHash)
function sanitizeUser(userObj) {
  const obj = userObj.toObject ? userObj.toObject() : { ...userObj };
  delete obj.passwordHash;
  return obj;
}

// POST /api/auth/register - Register a new user
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      age = 30,
      gender = 'Other',
      height,
      weight,
      activityLevel = 'Beginner',
      fitnessLevel,
      dietaryPreference = 'Any',
      exercisePreferences = [],
      availableTime = 30,
      healthConstraints = []
    } = req.body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    if (User.db && User.db.readyState === 1) {
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(400).json({ error: 'An account with this email already exists.' });
      }
    } else {
      for (const u of memoryUsers.values()) {
        if (u.email === normalizedEmail) {
          return res.status(400).json({ error: 'An account with this email already exists.' });
        }
      }
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const userData = {
      name: name ? String(name).trim() : normalizedEmail.split('@')[0],
      email: normalizedEmail,
      passwordHash,
      age: Number(age),
      gender: String(gender),
      height: height ? Number(height) : undefined,
      weight: weight ? Number(weight) : undefined,
      activityLevel,
      fitnessLevel: fitnessLevel || activityLevel,
      dietaryPreference,
      exercisePreferences: Array.isArray(exercisePreferences) ? exercisePreferences : [],
      availableTime: Number(availableTime),
      healthConstraints: Array.isArray(healthConstraints) ? healthConstraints : []
    };

    let user;
    if (User.db && User.db.readyState === 1) {
      user = new User(userData);
      await user.save();
    } else {
      const memId = 'mem_user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      user = {
        _id: memId,
        ...userData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      memoryUsers.set(memId, user);
    }

    const token = jwt.sign({ id: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed', details: err.message });
  }
});

// POST /api/auth/login - User Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Both email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    let user = null;

    if (User.db && User.db.readyState === 1) {
      user = await User.findOne({ email: normalizedEmail });
    } else {
      for (const u of memoryUsers.values()) {
        if (u.email === normalizedEmail) {
          user = u;
          break;
        }
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'No account found with this email. Please click "Sign Up" below to register.' });
    }

    if (!user.passwordHash) {
      return res.status(401).json({ error: 'This profile was created in guest mode without a password. Please click "Sign Up" to create your account password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password. Please check your credentials and try again.' });
    }

    const token = jwt.sign({ id: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({
      message: 'Login successful',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

// GET /api/auth/me - Get current logged in user
router.get('/me', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    let user = null;

    if (User.db && User.db.readyState === 1) {
      if (!mongoose.isValidObjectId(userId)) {
        return res.status(404).json({ error: 'User profile not found.' });
      }
      user = await User.findById(userId);
    } else {
      user = memoryUsers.get(userId);
    }

    if (!user) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve profile', details: err.message });
  }
});

// PUT /api/auth/profile - Update current logged in user profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const allowedUpdates = [
      'name', 'age', 'gender', 'height', 'weight',
      'activityLevel', 'fitnessLevel', 'dietaryPreference',
      'exercisePreferences', 'availableTime', 'healthConstraints'
    ];

    const updates = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    let updatedUser = null;
    if (User.db && User.db.readyState === 1) {
      updatedUser = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true, runValidators: true });
    } else {
      const existing = memoryUsers.get(userId);
      if (existing) {
        updatedUser = { ...existing, ...updates, updatedAt: new Date().toISOString() };
        memoryUsers.set(userId, updatedUser);
      }
    }

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.json({
      message: 'Profile updated successfully',
      user: sanitizeUser(updatedUser)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update profile', details: err.message });
  }
});

module.exports = router;
