const express = require('express');
const OpenAI = require('openai');
const authMiddleware = require('../middleware/auth');
const { Chat } = require('../models/Models');
const router = express.Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Ask AI a question
router.post('/ask', authMiddleware, async (req, res) => {
  try {
    const { question } = req.body;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are StudyBuddy, a smart AI education assistant. 
          When answering:
          1. Give a clear, detailed explanation
          2. Provide step-by-step solutions when relevant
          3. Suggest 2-3 YouTube search terms the student can use to learn more
          Format your response as:
          **Answer:** [explanation]
          **Step-by-step:** [steps if applicable]
          **Learn more on YouTube:** [search terms]`
        },
        { role: 'user', content: question }
      ],
      max_tokens: 800
    });

    const answer = completion.choices[0].message.content;

    // Save to history
    const chat = new Chat({ user: req.user.id, question, answer });
    await chat.save();

    res.json({ answer, id: chat._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get chat history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const history = await Chat.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Summarize YouTube / URL content
router.post('/summarize-url', authMiddleware, async (req, res) => {
  try {
    const { url } = req.body;
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are an education assistant. Summarize the content from the given URL/topic and provide key takeaways.' },
        { role: 'user', content: `Summarize the content from this URL or topic: ${url}` }
      ],
      max_tokens: 600
    });
    res.json({ summary: completion.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
