const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema(
  {
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InventoryBatch',
      required: true,
      index: true,
    },
    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: true,
      index: true,
    },
    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
    },
    movementType: {
      type: String,
      enum: ['STOCK_IN', 'STOCK_OUT', 'WASTAGE', 'ADJUSTMENT', 'REVERSAL'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    referenceModel: {
      type: String,
      enum: ['Purchase', 'Sale', 'Adjustment'],
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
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

module.exports = mongoose.model('StockMovement', stockMovementSchema);
