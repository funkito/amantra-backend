import { uploadImagesBodySchema } from '../schemas/media.schema.js';
import { mediaService } from '../services/media.service.js';

export const mediaController = {
  async uploadImages(req, res) {
    const body = uploadImagesBodySchema.parse(req.body ?? {});
    const files = Array.isArray(req.files) ? req.files : [];

    const uploadedImages = await mediaService.uploadImages({
      files,
      folder: body.folder,
    });

    return res.status(201).json({
      ok: true,
      data: uploadedImages,
    });
  },
};
