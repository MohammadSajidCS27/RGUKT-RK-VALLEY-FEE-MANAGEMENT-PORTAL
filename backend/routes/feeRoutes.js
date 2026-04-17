const express = require('express');
const router = express.Router();
const { getStudentFee, getAllFees, getStudentFeeHistory, generateFeeReport } = require('../controllers/feeController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/history', authMiddleware, roleMiddleware('student'), getStudentFeeHistory);
router.get('/report', authMiddleware, roleMiddleware('admin', 'finance_officer'), generateFeeReport);
router.get('/:studentId', authMiddleware, getStudentFee);
router.get('/', authMiddleware, roleMiddleware('admin', 'finance_officer'), getAllFees);

module.exports = router;
