
const express = require('express');

const courseController = require('../controllers/courseController');
const adminAuth = require('../middleware/adminAuthMiddleware');

const router = express.Router();

// Public routes
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourse);

// Admin-only routes
router.post('/', adminAuth, courseController.createCourse);
router.patch('/:id', adminAuth, courseController.updateCourse);
router.delete('/:id', adminAuth, courseController.deleteCourse);

module.exports = router;
