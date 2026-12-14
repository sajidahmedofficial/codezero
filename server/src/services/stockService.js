const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const AppError = require('../utils/AppError');

async function recordStockMovement(userId, productId, { type, quantity, note }) {
  let updatedProduct;
  let previousQuantity;
  let newQuantity;

  if (type === 'OUT') {
    // Atomic conditional update: only succeeds if current quantity >= requested quantity.
    // Prevents two simultaneous stock-out requests from pushing stock below zero.
    updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, userId, quantity: { $gte: quantity } },
      { $inc: { quantity: -quantity } },
      { new: true }
    );

    if (!updatedProduct) {
      const existing = await Product.findOne({ _id: productId, userId });
      if (!existing) {
        throw new AppError('Product not found', 404, 'NOT_FOUND');
      }
      throw new AppError(
        `Insufficient stock. Available quantity: ${existing.quantity}`,
        400,
        'INSUFFICIENT_STOCK'
      );
    }

    newQuantity = updatedProduct.quantity;
    previousQuantity = newQuantity + quantity;
  } else {
    updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, userId },
      { $inc: { quantity } },
      { new: true }
    );

    if (!updatedProduct) {
      throw new AppError('Product not found', 404, 'NOT_FOUND');
    }

    newQuantity = updatedProduct.quantity;
    previousQuantity = newQuantity - quantity;
  }

  const movement = await StockMovement.create({
    userId,
    productId,
    type,
    quantity,
    previousQuantity,
    newQuantity,
    note,
  });

  return { product: updatedProduct, movement };
}

async function listProductMovements(userId, productId, query) {
  const product = await Product.findOne({ _id: productId, userId });
  if (!product) {
    throw new AppError('Product not found', 404, 'NOT_FOUND');
  }

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = { userId, productId };

  const [movements, total] = await Promise.all([
    StockMovement.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    StockMovement.countDocuments(filter),
  ]);

  return {
    movements,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

module.exports = { recordStockMovement, listProductMovements };
