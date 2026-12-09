const mongoose = require('mongoose');

/**
 * Immutable chronological ledger for every farmer.
 * Positive runningBalancePaise = business owes farmer.
 * Negative runningBalancePaise = farmer holds advance balance from business.
 */
const farmerLedgerSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: true,
      index: true,
    },
    transactionId: {
      type: String,
      required: true,
      index: true,
    },
    transactionType: {
      type: String,
      enum: [
        'OPENING_BALANCE',
        'ADVANCE_GIVEN',
        'CROP_PURCHASE',
        'ADVANCE_ADJUSTMENT',
        'PAYMENT_MADE',
        'PURCHASE_REVERSAL',
        'DEBIT_ADJUSTMENT',
        'CREDIT_ADJUSTMENT',
      ],
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    debitPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    creditPaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    runningBalancePaise: {
      type: Number,
      required: true,
    },
    paymentMode: {
      type: String,
      trim: true,
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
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

module.exports = mongoose.model('FarmerLedger', farmerLedgerSchema);
