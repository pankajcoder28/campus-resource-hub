const express = require('express');

const {
  uploadResource,
  getResourcesForSubject,
  getResourceDownloadUrl,
} = require('../controllers/resourceController');

const {
  upload,
  validateFile,
} = require('../middleware/uploadMiddleware');

const adminAuthMiddleware = require('../middleware/adminAuthMiddleware');
const adminOriginMiddleware = require('../middleware/adminOriginMiddleware');

const router = express.Router();

router.post(
  '/upload',
  adminOriginMiddleware,
  adminAuthMiddleware,
  upload.single('file'),
  validateFile,
  uploadResource
);

router.get(
  '/subject/:courseId/:semesterId/:subjectId',
  getResourcesForSubject
);

router.get(
  '/:resourceId/:category/:fileId/download',
  getResourceDownloadUrl
);

module.exports = router;