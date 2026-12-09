const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Crop name is required'],
      unique: true,
      trim: true,
    },
    localName: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Cereal', 'Pulse', 'Oilseed', 'Spice', 'Other'],
      default: 'Cereal',
    },
    unit: {
      type: String,
      enum: ['quintal', 'kg'],
      default: 'quintal',
    },
    standardRatePaise: {
      type: Number,
      default: 0,
      min: 0,
    },
    defaultRateDeductionPaise: {
      type: Number,
      default: 200, // ₹2.00 per unit
      min: 0,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Crop', cropSchema);
