
const AppError = require('../utils/appError');

const errorMiddleware = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Handle invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    error = new AppError('Invalid resource ID', 400);
  }

  // Handle duplicate MongoDB fields
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];

    error = new AppError(
      `${field || 'Field'} already exists`,
      409
    );
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors)
      .map((item) => item.message);

    error = new AppError(messages.join('. '), 400);
  }

  // Handle invalid JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    error = new AppError('Invalid JSON request body', 400);
  }

  // Default status code
  const statusCode = error.statusCode || 500;

  // Send standardized error response
  res.status(statusCode).json({
    status: error.status || 'error',
    message: error.isOperational
      ? error.message
      : 'Something went wrong. Please try again later.',

    // Include debugging information only in development
    ...(process.env.NODE_ENV === 'development' && {
      error: err.message,
      stack: err.stack,
    }),
  });
};

module.exports = errorMiddleware;
