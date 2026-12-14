const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [1, 'Product name is required'],
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      trim: true,
      uppercase: true,
      minlength: [1, 'SKU is required'],
      maxlength: [40, 'SKU cannot exceed 40 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      minlength: [1, 'Category is required'],
      maxlength: [60, 'Category cannot exceed 60 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Quantity cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },
    lowStockThreshold: {
      type: Number,
      required: true,
      default: 5,
      min: [0, 'Low-stock threshold cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Low-stock threshold must be a whole number',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Enforce unique SKU per user (different users can reuse the same SKU)
productSchema.index({ userId: 1, sku: 1 }, { unique: true });

module.exports = mongoose.model('Product', productSchema);
