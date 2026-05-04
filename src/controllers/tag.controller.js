import { searchTagsQuerySchema, updateTagSchema, upsertManyTagsSchema, upsertTagSchema } from '../schemas/tag.schema.js';
import { tagService } from '../services/tag.service.js';

export const tagController = {
  async search(req, res) {
    const query = searchTagsQuerySchema.parse(req.query);
    const tags = await tagService.searchTags(query.query, query.limit);

    return res.status(200).json({
      ok: true,
      data: tags,
    });
  },

  async upsert(req, res) {
    const payload = upsertTagSchema.parse(req.body);
    const tag = await tagService.upsertTag(payload.name);

    return res.status(200).json({
      ok: true,
      data: tag,
    });
  },

  async upsertMany(req, res) {
    const payload = upsertManyTagsSchema.parse(req.body);
    const tags = await tagService.upsertManyTags(payload.tags);

    return res.status(200).json({
      ok: true,
      data: tags,
    });
  },

  async update(req, res) {
    const tagId = Number(req.params.tagId);
    const payload = updateTagSchema.parse(req.body);
    const tag = await tagService.updateTag(tagId, payload.name);

    return res.status(200).json({
      ok: true,
      data: tag,
    });
  },

  async remove(req, res) {
    const tagId = Number(req.params.tagId);
    await tagService.deleteTag(tagId);

    return res.status(200).json({
      ok: true,
    });
  },
};
