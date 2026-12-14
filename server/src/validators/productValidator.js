const AppError = require('../utils/AppError');

function validateCreateProductInput(body) {
  const errors = [];
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const sku = typeof body?.sku === 'string' ? body.sku.trim().toUpperCase() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const price = Number(body?.price);
  const quantity = body?.quantity === undefined ? 0 : Number(body.quantity);
  const lowStockThreshold =
    body?.lowStockThreshold === undefined ? 5 : Number(body.lowStockThreshold);

  if (!name || name.length > 120) {
    errors.push({ field: 'name', message: 'Product name must be 1 to 120 characters' });
  }
  if (!sku || sku.length > 40) {
    errors.push({ field: 'sku', message: 'SKU must be 1 to 40 characters' });
  }
  if (!category || category.length > 60) {
    errors.push({ field: 'category', message: 'Category must be 1 to 60 characters' });
  }
  if (Number.isNaN(price) || price < 0) {
    errors.push({ field: 'price', message: 'Price must be a number >= 0' });
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    errors.push({ field: 'quantity', message: 'Quantity must be a whole number >= 0' });
  }
  if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
    errors.push({
      field: 'lowStockThreshold',
      message: 'Low-stock threshold must be a whole number >= 0',
    });
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed', 400, 'VALIDATION_ERROR', errors);
  }

  return { name, sku, category, price, quantity, lowStockThreshold };
}

function validateUpdateProductInput(body) {
  const errors = [];
  const updates = {};

  if (body?.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 120) {
      errors.push({ field: 'name', message: 'Product name must be 1 to 120 characters' });
    } else {
      updates.name = name;
    }
  }

  if (body?.sku !== undefined) {
    const sku = typeof body.sku === 'string' ? body.sku.trim().toUpperCase() : '';
    if (!sku || sku.length > 40) {
      errors.push({ field: 'sku', message: 'SKU must be 1 to 40 characters' });
    } else {
      updates.sku = sku;
    }
  }

  if (body?.category !== undefined) {
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    if (!category || category.length > 60) {
      errors.push({ field: 'category', message: 'Category must be 1 to 60 characters' });
    } else {
      updates.category = category;
    }
  }

  if (body?.price !== undefined) {
    const price = Number(body.price);
    if (Number.isNaN(price) || price < 0) {
      errors.push({ field: 'price', message: 'Price must be a number >= 0' });
    } else {
      updates.price = price;
    }
  }

  if (body?.lowStockThreshold !== undefined) {
    const threshold = Number(body.lowStockThreshold);
    if (!Number.isInteger(threshold) || threshold < 0) {
      errors.push({
        field: 'lowStockThreshold',
        message: 'Low-stock threshold must be a whole number >= 0',
      });
    } else {
      updates.lowStockThreshold = threshold;
    }
  }

  if (Object.keys(updates).length === 0 && errors.length === 0) {
    errors.push({ field: 'body', message: 'At least one updatable field is required' });
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed', 400, 'VALIDATION_ERROR', errors);
  }

  return updates;
}

module.exports = { validateCreateProductInput, validateUpdateProductInput };
