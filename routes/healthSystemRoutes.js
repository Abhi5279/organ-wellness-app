const express = require('express');
const router = express.Router();
const { HealthSystem } = require('../models/Other');
const { healthSystems: fallbackHealthSystems } = require('../seed/allSeeds');

// GET /api/health-systems - Returns all 6 health systems and available goals
router.get('/', async (req, res) => {
  try {
    if (HealthSystem.db && HealthSystem.db.readyState === 1) {
      const dbSystems = await HealthSystem.find({}).lean();
      if (dbSystems && dbSystems.length > 0) {
        return res.json(dbSystems);
      }
    }
    // Return structured fallback seed data
    return res.json(fallbackHealthSystems);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve health systems', details: err.message });
  }
});

module.exports = router;
