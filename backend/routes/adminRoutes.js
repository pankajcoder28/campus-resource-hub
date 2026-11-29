const express = require('express');

const adminController = require('../controllers/adminController');
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware');

const router = express.Router();

// Public route: Admin login
router.post('/login', adminController.login);

// Protected routes: Admin authentication required
router.get('/me', adminAuthMiddleware, adminController.getMe);

router.post('/logout', adminAuthMiddleware, adminController.logout);

module.exports = router;