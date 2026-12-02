const express = require('express');

const adminController = require('../controllers/adminController');
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware');
const adminOriginMiddleware = require('../middleware/adminOriginMiddleware');

const router = express.Router();

const rateLimitModule = require('express-rate-limit');
const rateLimit = rateLimitModule.rateLimit || rateLimitModule;

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'fail',
    message: 'Too many login attempts. Please try again later.',
  },
});

router.post(
  '/login',
  adminOriginMiddleware,
  loginLimiter,
  adminController.login
);

router.get(
  '/me',
  adminAuthMiddleware,
  adminController.getMe
);

router.post(
  '/logout',
  adminOriginMiddleware,
  adminAuthMiddleware,
  adminController.logout
);

module.exports = router;