const express = require('express');
const authMiddleware = require('../middleware/auth');
const { Progress } = require('../models/Models');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const data = await Progress.find({ user: req.user.id }).sort({ date: -1 }).limit(30);
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/log', authMiddleware, async (req, res) => {
  try {
    const { date, studyMinutes, tasksCompleted, sessionsCompleted } = req.body;
    let entry = await Progress.findOne({ user: req.user.id, date });
    if (entry) {
      entry.studyMinutes += studyMinutes || 0;
      entry.tasksCompleted += tasksCompleted || 0;
      entry.sessionsCompleted += sessionsCompleted || 0;
      await entry.save();
    } else {
      entry = new Progress({ user: req.user.id, date, studyMinutes, tasksCompleted, sessionsCompleted });
      await entry.save();
    }
    res.json(entry);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
