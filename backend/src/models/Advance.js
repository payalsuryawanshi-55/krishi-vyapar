const mongoose = require('mongoose');

const advanceSchema = new mongoose.Schema(
  {
    advanceId: {
      type: String,
      unique: true,
      required: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    amountPaise: {
      type: Number,
      required: true,
      min: 1,
    },
    adjustedPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    remainingPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Other'],
      default: 'Cash',
    },
    referenceNumber: {
      type: String,
      trim: true,
    },
    purpose: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Advance', advanceSchema);
