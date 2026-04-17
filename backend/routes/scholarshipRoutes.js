const express = require('express');
const router = express.Router();
const { getAllScholarships, updateScholarship, getMyScholarship } = require('../controllers/scholarshipController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware('scholarship_officer', 'admin'), getAllScholarships);
router.get('/my', authMiddleware, roleMiddleware('student'), getMyScholarship);
router.put('/:studentId', authMiddleware, roleMiddleware('scholarship_officer'), updateScholarship);

module.exports = router;
