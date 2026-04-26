const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const chatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  studyMinutes: { type: Number, default: 0 },
  tasksCompleted: { type: Number, default: 0 },
  sessionsCompleted: { type: Number, default: 0 }
});

const timetableSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slots: [
    {
      day: String,
      time: String,
      subject: String,
      color: String
    }
  ],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = {
  Todo: mongoose.model('Todo', todoSchema),
  Chat: mongoose.model('Chat', chatSchema),
  Progress: mongoose.model('Progress', progressSchema),
  Timetable: mongoose.model('Timetable', timetableSchema)
};
