import { createBlogPostSchema, listBlogPostsQuerySchema, updateBlogPostSchema } from '../schemas/blog.schema.js';
import { blogService } from '../services/blog.service.js';

export const blogController = {
  async list(req, res) {
    const query = listBlogPostsQuerySchema.parse(req.query);
    const result = await blogService.listBlogPosts(query);

    return res.status(200).json({
      ok: true,
      data: result.items,
      meta: result.pagination,
    });
  },

  async detail(req, res) {
    const blogId = Number(req.params.blogId);
    const post = await blogService.getBlogPostById(blogId);

    return res.status(200).json({
      ok: true,
      data: post,
    });
  },

  async create(req, res) {
    const payload = createBlogPostSchema.parse(req.body);
    const post = await blogService.createBlogPost(payload, req.user);

    return res.status(201).json({
      ok: true,
      data: post,
    });
  },

  async update(req, res) {
    const blogId = Number(req.params.blogId);
    const payload = updateBlogPostSchema.parse(req.body);
    const post = await blogService.updateBlogPost(blogId, payload);

    return res.status(200).json({
      ok: true,
      data: post,
    });
  },

  async remove(req, res) {
    const blogId = Number(req.params.blogId);
    await blogService.deleteBlogPost(blogId);

    return res.status(200).json({
      ok: true,
    });
  },
};
