const mongoose = require('mongoose');

const checkResultSchema = new mongoose.Schema(
  {
    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Monitor',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['up', 'down'],
      required: true,
    },
    statusCode: {
      type: Number,
    },
    responseTimeMs: {
      type: Number,
    },
    errorMessage: {
      type: String,
    },
    checkedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

// TTL index: results expire after 7 days (604800 seconds)
checkResultSchema.index({ checkedAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

module.exports = mongoose.model('CheckResult', checkResultSchema);
