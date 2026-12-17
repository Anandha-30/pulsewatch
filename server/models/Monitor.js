const mongoose = require('mongoose');
const validator = require('validator');

const monitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Monitor name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name must be at most 60 characters'],
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
      validate: {
        validator: (v) => validator.isURL(v, { protocols: ['http', 'https'], require_protocol: true }),
        message: 'URL must be a valid http or https URL',
      },
    },
    method: {
      type: String,
      enum: ['GET', 'HEAD'],
      default: 'GET',
    },
    intervalMinutes: {
      type: Number,
      enum: [1, 5, 10, 30],
      default: 5,
    },
    expectedStatus: {
      type: Number,
      default: 200,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastStatus: {
      type: String,
      enum: ['up', 'down', 'unknown'],
      default: 'unknown',
    },
    lastCheckedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

monitorSchema.index({ url: 1 }, { unique: true });

module.exports = mongoose.model('Monitor', monitorSchema);
