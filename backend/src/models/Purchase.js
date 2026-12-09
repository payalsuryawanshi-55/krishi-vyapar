const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema(
  {
    purchaseNumber: {
      type: String,
      unique: true,
      required: true,
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: true,
      index: true,
    },
    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true,
      index: true,
    },
    season: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Season',
      required: true,
      index: true,
    },
    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
    },
    vehicleNumber: {
      type: String,
      trim: true,
    },
    weightUnit: {
      type: String,
      enum: ['quintal', 'kg'],
      default: 'quintal',
    },
    grossWeight: {
      type: Number,
      required: true,
      min: 0,
    },
    tareWeight: {
      type: Number,
      default: 0,
      min: 0,
    },
    netWeight: {
      type: Number,
      required: true,
      min: 0,
    },
    quantityDeduction: {
      type: Number,
      default: 0,
      min: 0,
    },
    finalPayableQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    referenceRatePaise: {
      type: Number,
      required: true,
      min: 0,
    },
    rateDeductionPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    finalRatePaise: {
      type: Number,
      required: true,
      min: 0,
    },
    grossAmountPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    advanceAdjustedPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    amountPaidPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    remainingPayablePaise: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Other'],
      default: 'Cash',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid'],
      default: 'Pending',
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
      index: true,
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

module.exports = mongoose.model('Purchase', purchaseSchema);
