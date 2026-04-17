const { Query, User } = require('../models');
const { sendEmail } = require('../utils/emailService');

const getMyQueries = async (req, res) => {
  try {
    const queries = await Query.findAll({ where: { user_id: req.user.id }, order: [['createdAt', 'DESC']] });
    res.json({ queries });
  } catch (error) {
    console.error('GetMyQueries error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const createQuery = async (req, res) => {
  try {
    const { message } = req.body;
    const query = await Query.create({ user_id: req.user.id, message, status: 'pending' });
    res.status(201).json({ message: 'Query submitted successfully.', query });
  } catch (error) {
    console.error('CreateQuery error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getAllQueries = async (req, res) => {
  try {
    const queries = await Query.findAll({ include: [{ model: User, as: 'user', attributes: ['name', 'email'] }], order: [['createdAt', 'DESC']] });
    res.json({ queries });
  } catch (error) {
    console.error('GetAllQueries error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const replyQuery = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;
    const query = await Query.findByPk(id);
    if (!query) return res.status(404).json({ message: 'Query not found.' });
    
    query.reply = reply;
    query.status = 'answered';
    await query.save();

    // Get user info to send email
    const user = await User.findByPk(query.user_id);
    if (user) {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #10B981;">Query Response - University Fee Management Portal</h2>
          <p>Dear <strong>${user.name}</strong>,</p>
          <p>Your query has been answered by the administration.</p>
          <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3>Your Query:</h3>
            <p>${query.message}</p>
            <h3 style="margin-top: 15px;">Response:</h3>
            <p>${reply}</p>
          </div>
          <p>If you have any further questions, please submit a new query.</p>
          <p>Best regards,<br/>University Administration</p>
        </div>
      `;
      await sendEmail(user.email, 'Query Response - University Fee Management Portal', emailHtml);
    }

    res.json({ message: 'Query replied successfully.', query });
  } catch (error) {
    console.error('ReplyQuery error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = { getMyQueries, createQuery, getAllQueries, replyQuery };