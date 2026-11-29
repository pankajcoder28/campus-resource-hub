
const multer = require("multer");
const path = require("path");

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const storage = multer.memoryStorage();

const allowedTypes = {
  ".pdf": "application/pdf",
  ".txt": "text/plain",
};

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (!allowedTypes[extension] || file.mimetype !== allowedTypes[extension]) {
    const error = new Error("Only PDF and TXT files are allowed.");
    error.statusCode = 400;
    return cb(error);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
});

const validateFile = (req, res, next) => {
  if (!req.file) {
    const error = new Error("Please upload a file.");
    error.statusCode = 400;
    return next(error);
  }

  const extension = path.extname(req.file.originalname).toLowerCase();

  if (extension === ".pdf") {
    const signature = req.file.buffer.subarray(0, 5).toString("ascii");

    if (signature !== "%PDF-") {
      const error = new Error("Invalid PDF file.");
      error.statusCode = 400;
      return next(error);
    }
  }

  if (extension === ".txt") {
    const content = req.file.buffer.toString("utf8");

    if (content.includes("\u0000")) {
      const error = new Error("Invalid text file.");
      error.statusCode = 400;
      return next(error);
    }
  }

  next();
};

module.exports = {
  upload,
  validateFile,
};
