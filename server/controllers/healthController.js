const asyncHandler = require('../middleware/asyncHandler');

const getHealth = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PulseWatch API is healthy',
    timestamp: new Date().toISOString(),
  });
});

module.exports = {
  getHealth,
};
