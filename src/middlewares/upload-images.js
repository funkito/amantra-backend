import multer from 'multer';
import { AppError } from '../lib/app-error.js';
import { allowedImageMimeTypes, maxUploadSizeBytes } from '../lib/uploads.js';

const memoryStorage = multer.memoryStorage();

function imageFileFilter(_req, file, callback) {
  if (!allowedImageMimeTypes.includes(file.mimetype)) {
    callback(new AppError('Only JPG, PNG and WEBP images are allowed', 400));
    return;
  }

  callback(null, true);
}

export const uploadImagesMiddleware = multer({
  storage: memoryStorage,
  limits: {
    fileSize: maxUploadSizeBytes,
    files: 8,
  },
  fileFilter: imageFileFilter,
}).array('images', 8);
