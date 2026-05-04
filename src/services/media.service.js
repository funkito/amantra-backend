import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { AppError } from '../lib/app-error.js';
import { buildStoredImageName, ensureUploadFolder, toPublicUploadPath } from '../lib/uploads.js';
import { mediaRepository } from '../repositories/media.repository.js';

/**
 * Image processing service with strict validation and WEBP compression.
 */
export const mediaService = {
  async uploadImages({ files, folder }) {
    if (!files || files.length === 0) {
      throw new AppError('At least one image file is required', 400);
    }

    const targetDirectory = await ensureUploadFolder(folder);

    const storedImages = [];

    for (const file of files) {
      const fileName = buildStoredImageName(file.originalname);
      const absoluteFilePath = path.join(targetDirectory, fileName);

      await sharp(file.buffer)
        .rotate()
        .resize({
          width: 2000,
          height: 2000,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({
          quality: 82,
          effort: 4,
        })
        .toFile(absoluteFilePath);

      const relativePath = toPublicUploadPath(folder, fileName);
      const stats = await fs.stat(absoluteFilePath);

      storedImages.push({
        fileName,
        originalName: file.originalname,
        mimeType: 'image/webp',
        size: stats.size,
        folder,
        relativePath,
      });
    }

    return mediaRepository.registerMany(storedImages);
  },
};
