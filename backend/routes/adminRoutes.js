const express = require('express');
const router = express.Router();
const { 
  updateWorkingDays, 
  getDashboardStats,
  getFeeSettings,
  updateBatchFeeSettings,
  sendFeeDueEmails,
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.put('/working-days', authMiddleware, roleMiddleware('admin'), updateWorkingDays);
router.get('/stats', authMiddleware, roleMiddleware('admin'), getDashboardStats);
router.get('/fee-settings', authMiddleware, roleMiddleware('admin'), getFeeSettings);
router.put('/batch-fee-settings', authMiddleware, roleMiddleware('admin'), updateBatchFeeSettings);
router.post('/send-fee-dues', authMiddleware, roleMiddleware('admin'), sendFeeDueEmails);

module.exports = router;
