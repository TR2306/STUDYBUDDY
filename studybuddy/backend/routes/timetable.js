const express = require('express');
const authMiddleware = require('../middleware/auth');
const { Timetable } = require('../models/Models');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const tt = await Timetable.findOne({ user: req.user.id });
    res.json(tt || { slots: [] });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { slots } = req.body;
    let tt = await Timetable.findOne({ user: req.user.id });
    if (tt) { tt.slots = slots; tt.updatedAt = new Date(); await tt.save(); }
    else { tt = new Timetable({ user: req.user.id, slots }); await tt.save(); }
    res.json(tt);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
