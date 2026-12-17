const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../middleware/AppError');
const Monitor = require('../models/Monitor');

const getMonitors = asyncHandler(async (req, res) => {
  // Support ?status=up|down|unknown and ?search=name (case-insensitive)
  const filter = {};
  if (req.query.status) filter.lastStatus = req.query.status;
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };

  const monitors = await Monitor.find(filter).sort({ createdAt: -1 });
  res.json({
    success: true,
    count: monitors.length,
    data: monitors,
    message: 'Monitors retrieved',
  });
});

const createMonitor = asyncHandler(async (req, res) => {
  // Prevent duplicate URLs (case-insensitive)
  const existing = await Monitor.findOne({ url: req.body.url }).lean();
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'A monitor with this URL already exists',
      data: null,
    });
  }
  const monitor = await Monitor.create(req.body);
  res.status(201).json({
    success: true,
    data: monitor,
    message: 'Monitor created',
  });
});

const getMonitor = asyncHandler(async (req, res) => {
  const monitor = await Monitor.findById(req.params.id);
  if (!monitor) {
    return res.status(404).json({
      success: false,
      message: `Monitor not found with id ${req.params.id}`,
      data: null,
    });
  }
  res.json({
    success: true,
    data: monitor,
    message: 'Monitor retrieved',
  });
});

const updateMonitor = asyncHandler(async (req, res) => {
  const existing = await Monitor.findOne({ url: req.body.url }).lean();
  if (existing && existing._id.toString() !== req.params.id) {
    return res.status(409).json({
      success: false,
      message: 'A monitor with this URL already exists',
      data: null,
    });
  }
  const monitor = await Monitor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!monitor) {
    return res.status(404).json({
      success: false,
      message: `Monitor not found with id ${req.params.id}`,
      data: null,
    });
  }
  res.json({
    success: true,
    data: monitor,
    message: 'Monitor updated',
  });
});

const deleteMonitor = asyncHandler(async (req, res) => {
  // Delete the monitor and its CheckResults
  await CheckResult.deleteMany({ monitor: req.params.id });
  const monitor = await Monitor.findByIdAndDelete(req.params.id);
  if (!monitor) {
    return res.status(404).json({
      success: false,
      message: `Monitor not found with id ${req.params.id}`,
      data: null,
    });
  }
  res.json({
    success: true,
    data: null,
    message: 'Monitor deleted',
  });
});

const toggleMonitor = asyncHandler(async (req, res) => {
  const monitor = await Monitor.findById(req.params.id);
  if (!monitor) {
    return res.status(404).json({
      success: false,
      message: `Monitor not found with id ${req.params.id}`,
      data: null,
    });
  }
  monitor.isActive = !monitor.isActive;
  await monitor.save();
  res.json({
    success: true,
    data: monitor,
    message: `Monitor ${monitor.isActive ? 'activated' : 'deactivated'}`,
  });
});

const CheckResult = require('../models/CheckResult');

module.exports = {
  getMonitors,
  createMonitor,
  getMonitor,
  updateMonitor,
  deleteMonitor,
  toggleMonitor,
};
