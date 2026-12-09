const mongoose = require('mongoose');

const businessSettingsSchema = new mongoose.Schema(
  {
    businessName: {
      type: String,
      default: 'Krishi Vyapar Trading Co.',
      trim: true,
    },
    address: {
      type: String,
      default: 'Mandi Road, Madhya Pradesh',
      trim: true,
    },
    mobile: {
      type: String,
      default: '9876543210',
      trim: true,
    },
    gstin: {
      type: String,
      trim: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    defaultWeightUnit: {
      type: String,
      enum: ['quintal', 'kg'],
      default: 'quintal',
    },
    defaultRateDeductionPaise: {
      type: Number,
      default: 200, // ₹2.00
      min: 0,
    },
    defaultPaymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Other'],
      default: 'Cash',
    },
    invoicePrefix: {
      type: String,
      default: 'KV',
      trim: true,
    },
    language: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('BusinessSettings', businessSettingsSchema);
