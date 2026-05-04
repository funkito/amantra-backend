import { publicBlogPostsQuerySchema, publicProductsQuerySchema } from '../schemas/public.schema.js';
import { publicService } from '../services/public.service.js';

export const publicController = {
  async listProducts(req, res) {
    const query = publicProductsQuerySchema.parse(req.query);
    const result = await publicService.listProducts(query);

    return res.status(200).json({
      ok: true,
      data: result.items,
      tags: result.availableTags,
      meta: result.pagination,
    });
  },

  async detailProduct(req, res) {
    const product = await publicService.getProductBySlug(req.params.slug);

    return res.status(200).json({
      ok: true,
      data: product,
    });
  },

  async listBlogPosts(req, res) {
    const query = publicBlogPostsQuerySchema.parse(req.query);
    const result = await publicService.listBlogPosts(query);

    return res.status(200).json({
      ok: true,
      data: result.items,
      tags: result.availableTags,
      meta: result.pagination,
    });
  },

  async detailBlogPost(req, res) {
    const post = await publicService.getBlogPostBySlug(req.params.slug);

    return res.status(200).json({
      ok: true,
      data: post,
    });
  },
};
