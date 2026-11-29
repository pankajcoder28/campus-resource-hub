
const express = require('express');

const semesterController = require('../controllers/semesterController');
const adminAuth = require('../middleware/adminAuthMiddleware');

const router = express.Router();

// Public routes
router.get('/', semesterController.getAllSemesters);
router.get('/:id', semesterController.getSemester);

// Admin-only routes
router.post('/', adminAuth, semesterController.createSemester);
router.patch('/:id', adminAuth, semesterController.updateSemester);
router.delete('/:id', adminAuth, semesterController.deleteSemester);

module.exports = router;
