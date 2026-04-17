const express = require('express');
const router = express.Router();
const { createQuery, getMyQueries, getAllQueries, replyQuery } = require('../controllers/queryController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.post('/', authMiddleware, roleMiddleware('student'), createQuery);
router.get('/my', authMiddleware, roleMiddleware('student'), getMyQueries);
router.get('/', authMiddleware, roleMiddleware('admin'), getAllQueries);
router.put('/:id', authMiddleware, roleMiddleware('admin'), replyQuery);

module.exports = router;
