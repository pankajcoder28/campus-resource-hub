const AppError = require('../utils/appError');

const adminOriginMiddleware = (req, res, next) => {
  const allowedOrigin = process.env.FRONTEND_URL;

  const requestOrigin = req.get('origin');

  // Requests from browsers must come from the configured frontend.
  // Requests without an Origin header, such as Postman, are allowed.
  if (requestOrigin && requestOrigin !== allowedOrigin) {
    return next(
      new AppError('Request origin is not allowed.', 403)
    );
  }

  next();
};

module.exports = adminOriginMiddleware;