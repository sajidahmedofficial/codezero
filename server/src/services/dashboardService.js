const Product = require('../models/Product');

async function getDashboardSummary(userId) {
  const products = await Product.find({ userId })
    .select('name sku category price quantity lowStockThreshold')
    .lean();

  let totalStockValue = 0;
  const lowStockProducts = [];

  for (const product of products) {
    totalStockValue += product.price * product.quantity;
    if (product.quantity <= product.lowStockThreshold) {
      lowStockProducts.push(product);
    }
  }

  lowStockProducts.sort((a, b) => a.quantity - b.quantity);

  return {
    totalProducts: products.length,
    totalStockValue: Math.round(totalStockValue * 100) / 100,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
  };
}

module.exports = { getDashboardSummary };
