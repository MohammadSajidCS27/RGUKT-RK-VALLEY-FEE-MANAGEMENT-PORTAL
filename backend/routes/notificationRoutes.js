const express = require('express');
const router = express.Router();
const { 
  createNotification, 
  getMyNotifications, 
  getAllNotifications, 
  markAsRead, 
  markAllAsRead 
} = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Create notification (admin, scholarship_officer, finance_officer)
router.post('/', authMiddleware, roleMiddleware('admin', 'scholarship_officer', 'finance_officer'), createNotification);

// Get all notifications sent by admin/officers (for management view)
router.get('/all', authMiddleware, roleMiddleware('admin', 'scholarship_officer', 'finance_officer'), getAllNotifications);

// Get my notifications (students)
router.get('/my', authMiddleware, getMyNotifications);

// Mark single notification as read
router.put('/:id/read', authMiddleware, markAsRead);

// Mark all notifications as read
router.put('/read-all', authMiddleware, markAllAsRead);

module.exports = router;
