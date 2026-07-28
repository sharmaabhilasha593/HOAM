const express = require('express');
const router = express.Router();
const { getUserProfile, getStudentProfileById } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, getUserProfile);
router.get('/profile', authMiddleware, getUserProfile);
router.get('/profile/:studentId', authMiddleware, getStudentProfileById);
router.get('/:studentId', authMiddleware, getStudentProfileById);

module.exports = router;
