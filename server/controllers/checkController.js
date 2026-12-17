const asyncHandler = require('../middleware/asyncHandler');
const { checkMonitor } = require('../services/checkService');
const CheckResult = require('../models/CheckResult');
const Monitor = require('../models/Monitor');

/**
 * Manual check endpoint – triggers a check for a specific monitor.
 * Returns the result of that check.
 */
const checkMonitorManual = asyncHandler(async (req, res) => {
  const monitor = await Monitor.findById(req.params.id);
  if (!monitor) {
    return res.status(404).json({
      success: false,
      message: `Monitor not found with id ${req.params.id}`,
      data: null,
    });
  }

  // Directly invoke the check; this is a synchronous operation that never throws.
  await checkMonitor(monitor);

  // Fetch the latest result to return to the caller
  const latest = await CheckResult.findOne({ monitor: monitor._id })
    .sort({ checkedAt: -1 })
    .lean();

  res.json({
    success: true,
    message: 'Manual check completed',
    data: {
      status: latest.status,
      statusCode: latest.statusCode,
      responseTimeMs: latest.responseTimeMs,
      errorMessage: latest.errorMessage,
      checkedAt: latest.checkedAt,
    },
  });
});

/**
 * GET /api/monitors/:id/results?limit=50 (max 200)
 * Returns the latest results for a monitor, newest first.
 */
const getMonitorResults = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
  const monitor = await Monitor.findById(req.params.id);
  if (!monitor) {
    return res.status(404).json({
      success: false,
      message: `Monitor not found with id ${req.params.id}`,
      data: null,
    });
  }

  const results = await CheckResult.find({ monitor: monitor._id })
    .sort({ checkedAt: -1 })
    .limit(limit)
    .lean();

  res.json({
    success: true,
    message: `Latest ${results.length} results for monitor ${monitor.name}`,
    data: results.map((r) => ({
      status: r.status,
      statusCode: r.statusCode,
      responseTimeMs: r.responseTimeMs,
      errorMessage: r.errorMessage,
      checkedAt: r.checkedAt,
    })),
  });
});

/**
 * GET /api/monitors/:id/stats
 * Returns:
 *   - uptime % (last 24h)
 *   - average response time (ms)
 *   - total checks (last 24h)
 *   - last downtime timestamp (or null)
 */
const getMonitorStats = asyncHandler(async (req, res) => {
  const monitor = await Monitor.findById(req.params.id);
  if (!monitor) {
    return res.status(404).json({
      success: false,
      message: `Monitor not found with id ${req.params.id}`,
      data: null,
    });
  }

  const now = new Date();
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // Aggregation pipeline
  const pipeline = [
    {
      $match: {
        monitor: monitor._id,
        checkedAt: { $gte: twentyFourHoursAgo },
      },
    },
    {
      $group: {
        _id: null,
        totalChecks: { $sum: 1 },
        upChecks: {
          $sum: {
            $cond: [{ $eq: ['$status', 'up'] }, 1, 0]
          },
        },
        downChecks: {
          $sum: {
            $cond: [{ $eq: ['$status', 'down'] }, 1, 0]
          },
        },
        avgResponseTime: { $avg: '$responseTimeMs' },
        lastDowntime: {
          $max: {
            $cond: [
              { $eq: ['$status', 'down'] },
              '$checkedAt',
              null,
            ],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalChecks: 1,
        upChecks: 1,
        downChecks: 1,
        avgResponseTime: { $round: ['$avgResponseTime', 2] },
        uptimePercent: {
          $round: [
            {
              $multiply: [
                { $divide: ['$upChecks', '$totalChecks'] },
                100,
              ],
            },
            2,
          ],
        },
        lastDowntime: 1,
      },
    },
  ];

  const result = await CheckResult.aggregate(pipeline);
  const stats = result.length ? result[0] : {
    totalChecks: 0,
    upChecks: 0,
    downChecks: 0,
    avgResponseTime: 0,
    uptimePercent: 0,
    lastDowntime: null,
  };

  res.json({
    success: true,
    message: 'Monitor stats for the last 24h',
    data: stats,
  });
});

/**
 * GET /api/dashboard/summary
 * Returns counts of total, up, down, paused (isActive) monitors.
 */
const getDashboardSummary = asyncHandler(async (req, res) => {
  const total = await Monitor.countDocuments();

  const upCount = await Monitor.countDocuments({ lastStatus: 'up', isActive: true });
  const downCount = await Monitor.countDocuments({ lastStatus: 'down', isActive: true });
  const pausedCount = await Monitor.countDocuments({ isActive: false });

  res.json({
    success: true,
    message: 'Dashboard summary',
    data: {
      total: total,
      up: upCount,
      down: downCount,
      paused: pausedCount,
    },
  });
});

module.exports = {
  checkMonitorManual,
  getMonitorResults,
  getMonitorStats,
  getDashboardSummary,
};