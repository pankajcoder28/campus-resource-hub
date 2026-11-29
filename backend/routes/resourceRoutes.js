
const express = require("express");

const {
  upload,
  validateFile,
} = require("../middleware/uploadMiddleware");

const {
  uploadResource,
} = require("../controllers/resourceController");

const router = express.Router();

// Upload one PDF or TXT file
router.post(
  "/upload",
  upload.single("file"),
  validateFile,
  uploadResource
);

module.exports = router;
