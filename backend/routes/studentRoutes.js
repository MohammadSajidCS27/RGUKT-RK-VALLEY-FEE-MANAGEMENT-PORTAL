const express = require('express');
const router = express.Router();
const { getAllStudents, getStudentById, createStudent, deleteStudent, updateStudent } = require('../controllers/studentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, roleMiddleware('admin'), getAllStudents);
router.get('/:id', authMiddleware, roleMiddleware('admin', 'student'), getStudentById);
router.post('/', authMiddleware, roleMiddleware('admin'), createStudent);
router.put('/:id', authMiddleware, roleMiddleware('admin'), updateStudent);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteStudent);

module.exports = router;
