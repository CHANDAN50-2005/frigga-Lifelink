const mongoose = require('mongoose');

const ITEM_CATEGORIES = [
  'Electronics',
  'Documents & IDs',
  'Wallets & Bags',
  'Keys',
  'Jewelry & Watches',
  'Clothing & Accessories',
  'Pets',
  'Books & Stationery',
  'Sports & Gear',
  'Other',
];

const itemSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['lost', 'found'],
      required: [true, 'Report type (lost or found) is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [2, 'Item name must be at least 2 characters'],
      maxlength: [120, 'Item name cannot exceed 120 characters'],
    },
    category: {
      type: String,
      enum: ITEM_CATEGORIES,
      required: [true, 'Category is required'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    color: {
      type: String,
      required: [true, 'Color is required'],
      trim: true,
      maxlength: [50, 'Color cannot exceed 50 characters'],
    },
    brand: {
      type: String,
      trim: true,
      maxlength: [80, 'Brand cannot exceed 80 characters'],
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Date lost/found is required'],
      index: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      index: true,
    },
    area: {
      type: String,
      required: [true, 'Area / neighborhood is required'],
      trim: true,
    },
    approximateLocation: {
      addressLabel: { type: String, trim: true, default: '' },
      lat: { type: Number, min: -90, max: 90, default: null },
      lng: { type: Number, min: -180, max: 180, default: null },
    },
    imageUrl: {
      type: String,
      default: '',
    },
    verificationQuestion: {
      type: String,
      trim: true,
      maxlength: [300, 'Verification question cannot exceed 300 characters'],
      default: 'Describe a unique mark, sticker, or hidden detail inside/on this item.',
      select: false,
    },
    status: {
      type: String,
      enum: ['active', 'matched', 'claimed', 'returned', 'removed'],
      default: 'active',
      index: true,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
    flagReason: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

itemSchema.index({ type: 1, status: 1, city: 1, category: 1 });
itemSchema.index({ title: 'text', description: 'text', brand: 'text', area: 'text' });

module.exports = mongoose.model('Item', itemSchema);
module.exports.ITEM_CATEGORIES = ITEM_CATEGORIES;
