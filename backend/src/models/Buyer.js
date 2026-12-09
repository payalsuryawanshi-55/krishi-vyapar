const mongoose = require('mongoose');

const buyerSchema = new mongoose.Schema(
  {
    buyerId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Buyer name is required'],
      trim: true,
      index: true,
    },
    businessName: {
      type: String,
      trim: true,
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'],
    },
    address: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    buyerType: {
      type: String,
      enum: ['Trader', 'Mill', 'Wholesaler', 'Mandi Agent', 'Other'],
      default: 'Trader',
    },
    paymentTerms: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Buyer', buyerSchema);
