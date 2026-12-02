const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const AdminSession = require('../models/adminSession');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

const SESSION_DURATION = 24 * 60 * 60 * 1000;
const COOKIE_NAME = 'crh_admin_session';

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: SESSION_DURATION,
});

// Admin login
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password
  ) {
    return next(new AppError('Please provide email and password.', 400));
  }

  if (
    !process.env.ADMIN_EMAIL ||
    !process.env.ADMIN_PASSWORD_HASH
  ) {
    return next(
      new AppError('Admin authentication is not configured.', 500)
    );
  }

  const isEmailCorrect =
    email.trim().toLowerCase() ===
    process.env.ADMIN_EMAIL.trim().toLowerCase();

  const isPasswordCorrect = await bcrypt.compare(
    password,
    process.env.ADMIN_PASSWORD_HASH
  );

  if (!isEmailCorrect || !isPasswordCorrect) {
    return next(new AppError('Invalid email or password.', 401));
  }

  // Remove any previous sessions for this single admin account.
  await AdminSession.deleteMany({
    adminEmail: process.env.ADMIN_EMAIL.toLowerCase(),
  });

  // Generate a random session token.
  const sessionToken = crypto.randomBytes(32).toString('hex');

  // Store only its SHA-256 hash in MongoDB.
  const tokenHash = crypto
    .createHash('sha256')
    .update(sessionToken)
    .digest('hex');

  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await AdminSession.create({
    adminEmail: process.env.ADMIN_EMAIL.toLowerCase(),
    tokenHash,
    expiresAt,
  });

  res.cookie(
    COOKIE_NAME,
    sessionToken,
    getCookieOptions()
  );

  res.status(200).json({
    status: 'success',
    message: 'Admin login successful.',
    data: {
      admin: {
        email: process.env.ADMIN_EMAIL,
        role: 'admin',
      },
    },
  });
});

// Check current admin session
exports.getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      admin: {
        email: req.admin.email,
        role: 'admin',
      },
    },
  });
});

// Admin logout
exports.logout = catchAsync(async (req, res) => {
  await AdminSession.deleteOne({
    _id: req.admin.sessionId,
  });

  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  res.status(200).json({
    status: 'success',
    message: 'Admin logged out successfully.',
  });
});