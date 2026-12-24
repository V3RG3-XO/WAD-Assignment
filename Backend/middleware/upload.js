const crypto = require('node:crypto');
const path = require('node:path');
const multer = require('multer');

const uploadDirectory = path.resolve(__dirname, '..', 'uploads');
const extensionByType = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    callback(null, `${crypto.randomUUID()}${extensionByType[file.mimetype]}`);
  }
});

const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!extensionByType[file.mimetype]) {
      return callback(new Error('Only JPEG, PNG, and WebP images are allowed.'));
    }
    return callback(null, true);
  }
});

module.exports = { imageUpload, uploadDirectory };
