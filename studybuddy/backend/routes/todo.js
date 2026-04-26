const express = require('express');
const authMiddleware = require('../middleware/auth');
const { Todo } = require('../models/Models');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const todo = new Todo({ user: req.user.id, text: req.body.text });
    await todo.save();
    res.json(todo);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(todo);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
