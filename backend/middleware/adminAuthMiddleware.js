const crypto = require('crypto');

const AdminSession = require('../models/adminSession');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

const adminAuthMiddleware = catchAsync(async (req, res, next) => {
  const sessionToken = req.cookies?.crh_admin_session;

  if (!sessionToken) {
    return next(
      new AppError('Admin authentication required. Please log in.', 401)
    );
  }

  const tokenHash = crypto
    .createHash('sha256')
    .update(sessionToken)
    .digest('hex');

  const session = await AdminSession.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  }).select('+tokenHash');

  if (!session) {
    return next(
      new AppError('Your admin session is invalid or expired.', 401)
    );
  }

  req.admin = {
    email: session.adminEmail,
    role: 'admin',
    sessionId: session._id,
  };

  next();
});

module.exports = adminAuthMiddleware;