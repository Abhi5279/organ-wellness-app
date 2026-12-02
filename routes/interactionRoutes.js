const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { Interaction } = require('../models/Other');

// In-memory store for interactions fallback
const memoryInteractions = [];

// POST /api/interactions - Record or update an interaction (viewed/accepted/completed)
router.post('/', async (req, res) => {
  try {
    const { userId, recommendationId, viewed, accepted, completed, feedback } = req.body;

    if (!userId || !recommendationId) {
      return res.status(400).json({ error: 'Fields "userId" and "recommendationId" are required.' });
    }

    const interactionData = {
      userId,
      recommendationId,
      viewed: viewed !== undefined ? Boolean(viewed) : false,
      accepted: accepted !== undefined ? Boolean(accepted) : false,
      completed: completed !== undefined ? Boolean(completed) : false,
      feedback: feedback || ''
    };

    // If connected to MongoDB and valid ObjectIds
    if (
      Interaction.db &&
      Interaction.db.readyState === 1 &&
      mongoose.Types.ObjectId.isValid(userId) &&
      mongoose.Types.ObjectId.isValid(recommendationId)
    ) {
      const updated = await Interaction.findOneAndUpdate(
        { userId, recommendationId },
        { $set: interactionData },
        { new: true, upsert: true }
      );
      return res.status(200).json(updated);
    }

    // Memory fallback
    const existingIdx = memoryInteractions.findIndex(
      i => String(i.userId) === String(userId) && String(i.recommendationId) === String(recommendationId)
    );

    if (existingIdx !== -1) {
      memoryInteractions[existingIdx] = {
        ...memoryInteractions[existingIdx],
        ...interactionData,
        updatedAt: new Date().toISOString()
      };
      return res.status(200).json(memoryInteractions[existingIdx]);
    } else {
      const newInteraction = {
        _id: 'int_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        ...interactionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      memoryInteractions.push(newInteraction);
      return res.status(201).json(newInteraction);
    }
  } catch (err) {
    return res.status(500).json({ error: 'Failed to record interaction', details: err.message });
  }
});

// GET /api/interactions/:userId - Get all interactions for a user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    if (Interaction.db && Interaction.db.readyState === 1 && mongoose.Types.ObjectId.isValid(userId)) {
      const interactions = await Interaction.find({ userId }).sort({ updatedAt: -1 }).lean();
      return res.json(interactions);
    }

    const userInteractions = memoryInteractions.filter(i => String(i.userId) === String(userId));
    return res.json(userInteractions);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch interactions', details: err.message });
  }
});

module.exports = router;
