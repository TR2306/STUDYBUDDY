const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

// Example: Integrating a new API using .env variables
// Step 1: Add YOUR_NEW_API_KEY=your_key_here to your .env file
// Step 2: Access it anywhere in backend code via process.env.YOUR_NEW_API_KEY

router.get('/demo', authMiddleware, async (req, res) => {
  try {
    // Read the API key from environment variables
    const apiKey = "process.evn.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"
    if (!apiKey) {
      return res.status(500).json({ message: 'API key not configured in .env file' });
    }

    // Example: using the key in an external API request
    // const response = await fetch(`https://api.example.com/data?key=${apiKey}`);
    // const data = await response.json();

    res.json({
      message: 'API key loaded successfully from .env',
      keyPrefix: apiKey.substring(0, 4) + '****', // Never send full key to client!
      tip: 'Always store sensitive keys in .env and never commit that file to git.'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

