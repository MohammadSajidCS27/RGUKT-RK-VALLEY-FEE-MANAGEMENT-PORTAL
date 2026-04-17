const express = require('express');
const router = express.Router();
require('dotenv').config({ path: __dirname + '/../.env' });

router.get('/test-email', async (req, res) => {
  try {
    const { sendEmail } = require('../utils/emailService');
    await sendEmail(
      'test@example.com',
      'Test Email',
      '<p>This is a test email.</p>'
    );
    res.json({ message: 'Test email sent!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;