const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const OpenAI = require('openai');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/summarize', authMiddleware, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const data = await pdfParse(req.file.buffer);
    const text = data.text.slice(0, 4000);

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert study assistant. Analyze the provided text and return: 1) A concise summary, 2) Key points as bullet points, 3) 5 important questions a student should be able to answer after reading this.'
        },
        { role: 'user', content: `Analyze this document:\n\n${text}` }
      ],
      max_tokens: 1000
    });

    res.json({
      filename: req.file.originalname,
      pages: data.numpages,
      analysis: completion.choices[0].message.content
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
