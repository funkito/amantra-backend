import { createProductSchema, listProductsQuerySchema, updateProductSchema } from '../schemas/product.schema.js';
import { productService } from '../services/product.service.js';

export const productController = {
  async list(req, res) {
    const query = listProductsQuerySchema.parse(req.query);
    const result = await productService.listProducts(query);

    return res.status(200).json({
      ok: true,
      data: result.items,
      meta: result.pagination,
    });
  },

  async detail(req, res) {
    const productId = Number(req.params.productId);
    const product = await productService.getProductById(productId);

    return res.status(200).json({
      ok: true,
      data: product,
    });
  },

  async create(req, res) {
    const payload = createProductSchema.parse(req.body);
    const product = await productService.createProduct(payload);

    return res.status(201).json({
      ok: true,
      data: product,
    });
  },

  async update(req, res) {
    const productId = Number(req.params.productId);
    const payload = updateProductSchema.parse(req.body);
    const product = await productService.updateProduct(productId, payload);

    return res.status(200).json({
      ok: true,
      data: product,
    });
  },

  async remove(req, res) {
    const productId = Number(req.params.productId);
    await productService.deleteProduct(productId);

    return res.status(200).json({
      ok: true,
    });
  },
};
