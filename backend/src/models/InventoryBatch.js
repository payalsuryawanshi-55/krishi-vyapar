const mongoose = require('mongoose');

const inventoryBatchSchema = new mongoose.Schema(
  {
    batchCode: {
      type: String,
      unique: true,
      required: true,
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
    purchase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Purchase',
      required: true,
    },
    unit: {
      type: String,
      enum: ['quintal', 'kg'],
      default: 'quintal',
    },
    quantityReceived: {
      type: Number,
      required: true,
      min: 0,
    },
    quantitySold: {
      type: Number,
      default: 0,
      min: 0,
    },
    quantityWasted: {
      type: Number,
      default: 0,
      min: 0,
    },
    quantityAvailable: {
      type: Number,
      required: true,
      min: 0,
    },
    costPerUnitPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    totalCostPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    stockDate: {
      type: Date,
      default: Date.now,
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

module.exports = mongoose.model('InventoryBatch', inventoryBatchSchema);
