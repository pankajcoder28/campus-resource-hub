
const express = require('express');

const subjectController = require('../controllers/subjectController');
const adminAuth = require('../middleware/adminAuthMiddleware');

const router = express.Router();

// Public routes
router.get('/', subjectController.getAllSubjects);
router.get('/:id', subjectController.getSubject);

// Admin-only routes
router.post('/', adminAuth, subjectController.createSubject);
router.patch('/:id', adminAuth, subjectController.updateSubject);
router.delete('/:id', adminAuth, subjectController.deleteSubject);

module.exports = router;
