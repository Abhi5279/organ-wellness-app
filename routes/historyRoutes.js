const express = require('express');
const History = require('../models/History');
const { optionalAuth, requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// In-memory store for fallback/testing when MongoDB is not connected
const memoryHistory = new Map();

// Helper to generate plan title
function generatePlanTitle(selectedGoals = [], selectedOrgans = []) {
  const organStr = selectedOrgans.length > 0 ? selectedOrgans.join(', ') : 'Multi-Organ';
  const goalStr = selectedGoals.length > 0 ? selectedGoals[0] : 'Wellness';
  const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${organStr} ${goalStr} Plan (${dateStr})`;
}

// POST /api/history - Save a new recommendation plan to history
router.post('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : (req.body.userId || 'guest_user');
    const {
      title,
      selectedGoals = [],
      selectedOrgans = [],
      userProfileSnapshot = {},
      recommendations = { food: [], exercise: [], other: [] },
      safetyAudit = { warnings: [], hasContraindications: false }
    } = req.body;

    const planTitle = title && String(title).trim() ? String(title).trim() : generatePlanTitle(selectedGoals, selectedOrgans);

    const historyData = {
      userId,
      title: planTitle,
      selectedGoals: Array.isArray(selectedGoals) ? selectedGoals : [],
      selectedOrgans: Array.isArray(selectedOrgans) ? selectedOrgans : [],
      userProfileSnapshot,
      recommendations: {
        food: Array.isArray(recommendations.food) ? recommendations.food : [],
        exercise: Array.isArray(recommendations.exercise) ? recommendations.exercise : [],
        other: Array.isArray(recommendations.other) ? recommendations.other : []
      },
      safetyAudit: {
        warnings: Array.isArray(safetyAudit.warnings) ? safetyAudit.warnings : [],
        hasContraindications: Boolean(safetyAudit.hasContraindications)
      }
    };

    if (History.db && History.db.readyState === 1 && userId !== 'guest_user') {
      const historyItem = new History(historyData);
      await historyItem.save();
      return res.status(201).json(historyItem);
    }

    // Fallback to in-memory store
    const memId = 'mem_hist_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const memItem = {
      _id: memId,
      ...historyData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    memoryHistory.set(memId, memItem);
    return res.status(201).json(memItem);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save recommendation plan to history', details: err.message });
  }
});

// GET /api/history - Get all history plans for a user
router.get('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : (req.query.userId || 'guest_user');

    if (History.db && History.db.readyState === 1 && userId !== 'guest_user') {
      const historyItems = await History.find({ userId }).sort({ createdAt: -1 });
      return res.json(historyItems);
    }

    // Filter memory store
    const userHistory = Array.from(memoryHistory.values())
      .filter(item => !userId || userId === 'guest_user' || item.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json(userHistory);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch history', details: err.message });
  }
});

// GET /api/history/:id - Fetch single history detail
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (History.db && History.db.readyState === 1) {
      try {
        const item = await History.findById(id);
        if (item) return res.json(item);
      } catch (e) {
        // Fallthrough to memory check
      }
    }

    if (memoryHistory.has(id)) {
      return res.json(memoryHistory.get(id));
    }

    return res.status(404).json({ error: 'History plan not found.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch history item', details: err.message });
  }
});

// DELETE /api/history/:id - Delete a saved plan
router.delete('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : (req.query.userId || req.body.userId);

    if (History.db && History.db.readyState === 1) {
      try {
        const query = userId ? { _id: id, userId } : { _id: id };
        const result = await History.findOneAndDelete(query);
        if (result) {
          return res.json({ message: 'Plan removed from history successfully.' });
        }
      } catch (e) {
        // Fallthrough to memory check
      }
    }

    if (memoryHistory.has(id)) {
      memoryHistory.delete(id);
      return res.json({ message: 'Plan removed from history successfully.' });
    }

    return res.status(404).json({ error: 'History plan not found or permission denied.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete history item', details: err.message });
  }
});

module.exports = { router, memoryHistory };
