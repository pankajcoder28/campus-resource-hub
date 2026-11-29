const {
  PutObjectCommand,
} = require("@aws-sdk/client-s3");

const { randomUUID } = require("crypto");
const path = require("path");

const b2 = require("../config/b2");

const uploadFileToB2 = async (file) => {
  if (!file || !file.buffer) {
    throw new Error("No file buffer provided.");
  }

  const extension = path.extname(file.originalname).toLowerCase();

  const allowedTypes = {
    ".pdf": "application/pdf",
    ".txt": "text/plain",
  };

  const contentType = allowedTypes[extension];

  if (!contentType) {
    throw new Error("Unsupported file type.");
  }

  // Generate a unique storage key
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

module.exports = uploadFileToB2;
