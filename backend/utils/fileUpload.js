const {
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} = require('@aws-sdk/client-s3');

const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const { randomUUID } = require('crypto');
const path = require('path');

const b2 = require('../config/b2');

const uploadFileToB2 = async (file) => {
  if (!file || !file.buffer) {
    throw new Error('No file buffer provided.');
  }

  const extension = path.extname(file.originalname).toLowerCase();

  const allowedTypes = {
    '.pdf': 'application/pdf',
    '.txt': 'text/plain',
  };

  const contentType = allowedTypes[extension];

  if (!contentType) {
    throw new Error('Unsupported file type.');
  }

  const fileKey = `resources/${randomUUID()}${extension}`;

  const command = new PutObjectCommand({
    Bucket: process.env.B2_BUCKET_NAME,
    Key: fileKey,
    Body: file.buffer,
    ContentType: contentType,
    ContentLength: file.size,
  });

  await b2.send(command);

  return {
    fileKey,
    originalName: file.originalname,
    contentType,
    size: file.size,
  };
};

// Delete an uploaded object from B2.
const deleteFileFromB2 = async (fileKey) => {
  if (!fileKey) return;

  const command = new DeleteObjectCommand({
    Bucket: process.env.B2_BUCKET_NAME,
    Key: fileKey,
  });

  await b2.send(command);
};

// Generate a temporary download URL.
const getFileDownloadUrl = async (fileKey, originalName) => {
  if (!fileKey) {
    throw new Error('File key is missing.');
  }

  const command = new GetObjectCommand({
    Bucket: process.env.B2_BUCKET_NAME,
    Key: fileKey,
    ResponseContentDisposition: `attachment; filename="${encodeURIComponent(
      originalName || 'download'
    )}"`,
  });

  return getSignedUrl(b2, command, {
    expiresIn: 300,
  });
};

module.exports = {
  uploadFileToB2,
  deleteFileFromB2,
  getFileDownloadUrl,
};