const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { BUDGET, TEAM_SIZE, CAPTAIN_MULTIPLIER, listEvents } = require('../scoring');

const router = express.Router();

// Regole del gioco: budget, squadra, capitano, eventi di punteggio e badge
router.get('/', authenticateToken, (req, res) => {
  const db = req.app.get('db');
  try {
    const achievements = db.prepare('SELECT code, name, description, icon, points FROM achievements ORDER BY points ASC').all();
    res.json({
      budget: BUDGET,
      teamSize: TEAM_SIZE,
      captainMultiplier: CAPTAIN_MULTIPLIER,
      ...listEvents(),
      achievements,
    });
  } catch (error) {
    console.error('Get rules error:', error);
    res.status(500).json({ error: 'Errore nel recupero regole' });
  }
});

module.exports = router;
