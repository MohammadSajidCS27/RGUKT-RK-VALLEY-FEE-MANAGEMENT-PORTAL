const { Notification, NotificationRecipient, User, Student } = require('../models');
const { Op } = require('sequelize');
const { sendEmail } = require('../utils/emailService');

const createNotification = async (req, res) => {
  try {
    const { title, message, recipient_type, recipient_ids } = req.body;
    const senderId = req.user.id;

    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required.' });
    }

    // Validate recipient_type
    const validTypes = ['all', 'students', 'specific'];
    if (!validTypes.includes(recipient_type)) {
      return res.status(400).json({ message: 'Invalid recipient type.' });
    }

    let targetUserIds = [];

    if (recipient_type === 'all') {
      // Send to all users with role 'student'
      const students = await User.findAll({ where: { role: 'student' } });
      targetUserIds = students.map(u => u.id);
    } else if (recipient_type === 'students') {
      // Send to all students (same as all for now)
      const students = await User.findAll({ where: { role: 'student' } });
      targetUserIds = students.map(u => u.id);
    } else if (recipient_type === 'specific') {
      if (!recipient_ids || !Array.isArray(recipient_ids) || recipient_ids.length === 0) {
        return res.status(400).json({ message: 'Recipient IDs array is required for specific type.' });
      }
      // Verify users exist
      const users = await User.findAll({ where: { id: recipient_ids } });
      if (users.length !== recipient_ids.length) {
        return res.status(400).json({ message: 'Some recipient IDs are invalid.' });
      }
      targetUserIds = recipient_ids;
    }

    // Create notification
    const notification = await Notification.create({
      title,
      message,
      sender_id: senderId,
      recipient_type,
      recipient_ids: recipient_ids ? recipient_ids.join(',') : null,
    });

    // Create recipient entries for all target users
    const recipientRecords = targetUserIds.map(userId => ({
      notification_id: notification.id,
      user_id: userId,
      is_read: false,
    }));
    await NotificationRecipient.bulkCreate(recipientRecords);

    // Send emails to all target users
    const targetUsers = await User.findAll({ where: { id: targetUserIds } });
    const emailPromises = targetUsers.map(user => {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1e3a8a;">New Notification</h2>
          <p>Dear <strong>${user.name}</strong>,</p>
          <p>You have received a new notification from the university administration.</p>
          <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3>${title}</h3>
            <p>${message}</p>
          </div>
          <p>Please login to your student portal to view the full details.</p>
          <p>Best regards,<br/>University Administration</p>
        </div>
      `;
      return sendEmail(user.email, `Notification: ${title}`, emailHtml).catch(err => 
        console.log('Email send failed:', err.message)
      );
    });
    await Promise.all(emailPromises);

    res.status(201).json({ 
      message: 'Notification sent successfully.', 
      notification,
      recipients_count: targetUserIds.length 
    });
  } catch (error) {
    console.error('CreateNotification error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    // Get all notifications where this user is a recipient
    const recipientRecords = await NotificationRecipient.findAll({
      where: { user_id: userId },
      include: [{ model: Notification, as: 'notification', include: [{ model: User, as: 'sender', attributes: ['name'] }] }],
      order: [['notification', 'created_at', 'DESC']],
    });

    const notifications = recipientRecords.map(r => ({
      id: r.notification.id,
      title: r.notification.title,
      message: r.notification.message,
      sender_name: r.sender?.name || 'System',
      created_at: r.notification.created_at,
      is_read: r.is_read,
      read_at: r.read_at,
    }));

    const unreadCount = notifications.filter(n => !n.is_read).length;

    res.json({ notifications, unread_count: unreadCount });
  } catch (error) {
    console.error('GetMyNotifications error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getAllNotifications = async (req, res) => {
  try {
    // Only admin/scholarship/finance officers can view all sent notifications
    const notifications = await Notification.findAll({
      include: [{ model: User, as: 'sender', attributes: ['name', 'email'] }],
      order: [['created_at', 'DESC']],
    });

    const notificationsWithCounts = await Promise.all(notifications.map(async (n) => {
      const recipientCount = await NotificationRecipient.count({ where: { notification_id: n.id } });
      const readCount = await NotificationRecipient.count({ where: { notification_id: n.id, is_read: true } });
      return {
        id: n.id,
        title: n.title,
        message: n.message,
        sender_name: n.sender?.name || 'System',
        recipient_type: n.recipient_type,
        created_at: n.created_at,
        recipients_count: recipientCount,
        read_count: readCount,
      };
    }));

    res.json({ notifications: notificationsWithCounts });
  } catch (error) {
    console.error('GetAllNotifications error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const record = await NotificationRecipient.findOne({
      where: { notification_id: id, user_id: userId },
    });

    if (!record) return res.status(404).json({ message: 'Notification not found.' });

    record.is_read = true;
    record.read_at = new Date();
    await record.save();

    res.json({ message: 'Marked as read.', notification: record });
  } catch (error) {
    console.error('MarkAsRead error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    await NotificationRecipient.update(
      { is_read: true, read_at: new Date() },
      { where: { user_id: userId, is_read: false } }
    );
    res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('MarkAllAsRead error:', error);
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

module.exports = {
  createNotification,
  getMyNotifications,
  getAllNotifications,
  markAsRead,
  markAllAsRead,
};
