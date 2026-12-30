const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    lostItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
      index: true,
    },
    foundItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
      index: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    classification: {
      type: String,
      enum: ['Strong Match', 'Possible Match', 'Weak Match'],
      required: true,
    },
    breakdown: {
      category: { type: Number, default: 0 },
      itemName: { type: Number, default: 0 },
      color: { type: Number, default: 0 },
      locationProximity: { type: Number, default: 0 },
      dateProximity: { type: Number, default: 0 },
      descriptionSimilarity: { type: Number, default: 0 },
    },
    matchedAttributes: [{ type: String }],
    differences: [{ type: String }],
    dismissedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

matchSchema.index({ lostItem: 1, foundItem: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);
