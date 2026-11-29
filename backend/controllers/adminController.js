
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Admin login
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    return next(
      new AppError('Please provide email and password', 400)
    );
  }

  // Check admin configuration
  if (
    !process.env.ADMIN_EMAIL ||
    !process.env.ADMIN_PASSWORD_HASH ||
    !process.env.JWT_SECRET
  ) {
    return next(
      new AppError('Admin authentication is not configured', 500)
    );
  }

  // Verify credentials
  const isEmailCorrect =
    email.trim().toLowerCase() ===
    process.env.ADMIN_EMAIL.trim().toLowerCase();

  const isPasswordCorrect = await bcrypt.compare(
    password,
    process.env.ADMIN_PASSWORD_HASH
  );

  if (!isEmailCorrect || !isPasswordCorrect) {
    return next(
      new AppError('Incorrect email or password', 401)
    );
  }

  // Generate JWT
  const token = jwt.sign(
    {
      email: process.env.ADMIN_EMAIL,
      role: 'admin',
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '1d',
    }
  );

  res.status(200).json({
    status: 'success',
    message: 'Admin login successful',
    token,
    data: {
      admin: {
        email: process.env.ADMIN_EMAIL,
        role: 'admin',
      },
    },
  });
});

// Get current admin details
exports.getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      admin: {
        email: req.admin.email,
        role: req.admin.role,
      },
    },
  });
});

// Admin logout
exports.logout = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Logout successful. Please remove the authentication token from the client.',
  });
});
