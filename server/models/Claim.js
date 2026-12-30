const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
      index: true,
    },
    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Match',
      default: null,
    },
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    finder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    verificationAnswer: {
      type: String,
      required: [true, 'Verification answer is required'],
      trim: true,
      minlength: [5, 'Please provide a more detailed verification answer'],
      maxlength: [1000, 'Verification answer cannot exceed 1000 characters'],
      select: false,
    },
    proofDetails: {
      type: String,
      trim: true,
      maxlength: [1000, 'Proof details cannot exceed 1000 characters'],
      default: '',
      select: false,
    },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected', 'Completed'],
      default: 'Pending',
      index: true,
    },
    reviewerNotes: {
      type: String,
      trim: true,
      maxlength: [500, 'Reviewer notes cannot exceed 500 characters'],
      default: '',
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

claimSchema.index({ item: 1, claimant: 1 });

module.exports = mongoose.model('Claim', claimSchema);
