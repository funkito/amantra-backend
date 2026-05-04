/**
 * Upload constants and path helpers.
 */
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

export const allowedImageMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const maxUploadSizeBytes = env.MAX_UPLOAD_SIZE_MB * 1024 * 1024;
export const absoluteUploadDir = path.resolve(process.cwd(), env.UPLOAD_DIR);

export function normalizeUploadFolder(folder = 'general') {
  const safeFolder = folder.trim().toLowerCase().replace(/[^a-z0-9/_-]+/g, '-').replace(/\/+/g, '/');
  return safeFolder || 'general';
}

export async function ensureUploadFolder(folder = 'general') {
  const normalizedFolder = normalizeUploadFolder(folder);
  const targetDirectory = path.join(absoluteUploadDir, normalizedFolder);
  await fs.mkdir(targetDirectory, { recursive: true });
  return targetDirectory;
}

export function buildStoredImageName(originalName = 'image') {
  const extensionless = originalName.replace(/\.[^.]+$/, '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
  const baseName = extensionless || 'image';
  const suffix = crypto.randomBytes(5).toString('hex');
  return `${Date.now()}-${baseName}-${suffix}.webp`;
}

export function toPublicUploadPath(folder, fileName) {
  const normalizedFolder = normalizeUploadFolder(folder);
  return `/uploads/${normalizedFolder}/${fileName}`.replace(/\/+/g, '/');
}
