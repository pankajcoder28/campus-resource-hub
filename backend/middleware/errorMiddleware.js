
const multer = require("multer");
const AppError = require("../utils/appError");

const errorMiddleware = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Handle Multer upload errors
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      error = new AppError("File size cannot exceed 5 MB", 400);
    } else if (err.code === "LIMIT_FILE_COUNT") {
      error = new AppError("Only one file can be uploaded at a time", 400);
    } else {
      error = new AppError("File upload failed: " + err.message, 400);
    }
  }

  // Handle custom upload validation errors
  else if (err.statusCode && err.statusCode < 500) {
    error = new AppError(err.message, err.statusCode);
  }

  // Handle invalid MongoDB ObjectId
  else if (err.name === "CastError") {
    error = new AppError("Invalid resource ID", 400);
  }

  // Handle duplicate MongoDB fields
  else if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];

    error = new AppError(
      `${field || "Field"} already exists`,
      409
    );
  }

  // Handle Mongoose validation errors
  else if (err.name === "ValidationError") {
    const messages = Object.values(err.errors)
      .map((item) => item.message);

    error = new AppError(messages.join(". "), 400);
  }

  // Handle invalid JSON request body
  else if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    "body" in err
  ) {
    error = new AppError("Invalid JSON request body", 400);
  }

  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    status: error.status || "error",
    message: error.isOperational
      ? error.message
      : "Something went wrong. Please try again later.",

    ...(process.env.NODE_ENV === "development" && {
      error: err.message,
      stack: err.stack,
    }),
  });
};

module.exports = errorMiddleware;
