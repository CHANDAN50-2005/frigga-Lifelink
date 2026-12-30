const mongoose = require('mongoose');

const recoverySchema = new mongoose.Schema(
  {
    claim: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Claim',
      required: true,
      unique: true,
    },
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
      index: true,
    },
    finder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    meetupNote: {
      type: String,
      trim: true,
      maxlength: [500, 'Meetup note cannot exceed 500 characters'],
      default: '',
    },
    finderInitiated: {
      type: Boolean,
      default: true,
    },
    finderConfirmed: {
      type: Boolean,
      default: false,
    },
    finderConfirmedAt: {
      type: Date,
      default: null,
    },
    ownerConfirmed: {
      type: Boolean,
      default: false,
    },
    ownerConfirmedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['Initiated', 'Completed'],
      default: 'Initiated',
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recovery', recoverySchema);
