const mongoose = require('mongoose');

const seasonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Season name is required'],
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['Rabi', 'Kharif', 'Zaid', 'Custom'],
      default: 'Rabi',
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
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

module.exports = mongoose.model('Season', seasonSchema);
