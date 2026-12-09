const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema(
  {
    saleNumber: {
      type: String,
      unique: true,
      required: true,
    },
    saleDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Buyer',
      required: true,
      index: true,
    },
    mandi: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mandi',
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
    },
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InventoryBatch',
      required: true,
    },
    quantitySold: {
      type: Number,
      required: true,
      min: 0.01,
    },
    unit: {
      type: String,
      enum: ['quintal', 'kg'],
      default: 'quintal',
    },
    sellingRatePaise: {
      type: Number,
      required: true,
      min: 0,
    },
    grossSaleAmountPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    transportationChargesPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    loadingChargesPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    commissionPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    otherExpensesPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    netSaleAmountPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentReceivedPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    pendingReceivablePaise: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Other'],
      default: 'Bank Transfer',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid'],
      default: 'Pending',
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

module.exports = mongoose.model('Sale', saleSchema);
