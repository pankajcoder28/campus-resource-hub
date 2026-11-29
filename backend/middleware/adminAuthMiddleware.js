
const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

const adminAuthMiddleware = catchAsync(async (req, res, next) => {
  // 1. Check JWT configuration
  if (!process.env.JWT_SECRET) {
    return next(
      new AppError('Authentication configuration error', 500)
    );
  }

  // 2. Extract token from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(
      new AppError('Authentication required. Please log in as admin.', 401)
    );
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next(
      new AppError('Authentication token is missing.', 401)
    );
  }

  // 3. Verify JWT
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError' ||
      error.name === 'NotBeforeError'
    ) {
      return next(
        new AppError('Invalid or expired authentication token.', 401)
      );
    }

    throw error;
  }

  // 4. Confirm admin role
  if (decoded.role !== 'admin') {
    return next(
      new AppError('You are not authorized to access this resource.', 403)
    );
  }

  // 5. Attach admin information to request
  req.admin = decoded;

  next();
});

module.exports = adminAuthMiddleware;
