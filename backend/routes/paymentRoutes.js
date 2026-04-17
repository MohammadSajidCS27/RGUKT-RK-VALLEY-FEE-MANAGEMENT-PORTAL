                                                                const express = require('express');
const router = express.Router();
const { getAllPayments, recordPayment, getStudentsWithFees, getStudentFeeDetails } = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware('finance_officer', 'admin'), getAllPayments);
router.get('/students', authMiddleware, roleMiddleware('finance_officer', 'admin'), getStudentsWithFees);
router.get('/students/:studentId', authMiddleware, roleMiddleware('finance_officer', 'admin'), getStudentFeeDetails);
router.post('/:studentId', authMiddleware, roleMiddleware('finance_officer'), recordPayment);

module.exports = router;
