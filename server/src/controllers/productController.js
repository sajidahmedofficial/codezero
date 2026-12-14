const asyncHandler = require('../utils/asyncHandler');
const {
  validateCreateProductInput,
  validateUpdateProductInput,
} = require('../validators/productValidator');
const productService = require('../services/productService');

const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.listProducts(req.user.id, req.query);
  res.status(200).json({
    success: true,
    data: {
      products: result.products,
      categories: result.categories,
    },
    meta: result.meta,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const input = validateCreateProductInput(req.body);
  const product = await productService.createProduct(req.user.id, input);

  res.status(201).json({
    success: true,
    data: { product },
  });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    data: { product },
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const updates = validateUpdateProductInput(req.body);
  const product = await productService.updateProduct(req.user.id, req.params.id, updates);

  res.status(200).json({
    success: true,
    data: { product },
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    data: { message: 'Product deleted successfully' },
  });
});

module.exports = {
  getProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
};
