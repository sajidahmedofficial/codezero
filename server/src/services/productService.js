const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const AppError = require('../utils/AppError');

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listProducts(userId, query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = { userId };

  if (typeof query.category === 'string' && query.category.trim()) {
    filter.category = query.category.trim();
  }

  if (typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { sku: regex }];
  }

  const [products, total, categories] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
    Product.distinct('category', { userId }),
  ]);

  return {
    products,
    categories: categories.sort((a, b) => a.localeCompare(b)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

async function createProduct(userId, data) {
  const product = await Product.create({
    ...data,
    userId,
  });

  if (product.quantity > 0) {
    await StockMovement.create({
      userId,
      productId: product._id,
      type: 'IN',
      quantity: product.quantity,
      previousQuantity: 0,
      newQuantity: product.quantity,
      note: 'Initial stock',
    });
  }

  return product;
}

async function getProductById(userId, productId) {
  const product = await Product.findOne({ _id: productId, userId });
  if (!product) {
    throw new AppError('Product not found', 404, 'NOT_FOUND');
  }
  return product;
}

async function updateProduct(userId, productId, updates) {
  const product = await Product.findOneAndUpdate(
    { _id: productId, userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!product) {
    throw new AppError('Product not found', 404, 'NOT_FOUND');
  }
  return product;
}

async function deleteProduct(userId, productId) {
  const product = await Product.findOneAndDelete({ _id: productId, userId });
  if (!product) {
    throw new AppError('Product not found', 404, 'NOT_FOUND');
  }
  await StockMovement.deleteMany({ productId, userId });
  return product;
}

module.exports = {
  listProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
};
