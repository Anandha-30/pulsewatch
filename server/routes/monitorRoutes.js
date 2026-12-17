const express = require('express');
const router = express.Router();

const {
  monitorBodyValidators,
  monitorQueryValidators,
  monitorIdParam,
  handleValidationErrors,
} = require('../middleware/validateMonitor');

const {
  getMonitors,
  getMonitor,
  createMonitor,
  updateMonitor,
  deleteMonitor,
  toggleMonitor,
} = require('../controllers/monitorController');

const {
  checkMonitorManual,
  getMonitorResults,
  getMonitorStats,
} = require('../controllers/checkController');

const {
  getDashboardSummary,
} = require('../controllers/checkController');

// -------------------------------------------------------
// GET /api/monitors   ?status=up|down|unknown   ?search=name
router.get(
  '/',
  monitorQueryValidators,
  handleValidationErrors,
  getMonitors
);

// -------------------------------------------------------
// POST /api/monitors   (body: name, url, method, intervalMinutes, expectedStatus)
router.post(
  '/',
  monitorBodyValidators,
  handleValidationErrors,
  createMonitor
);

// -------------------------------------------------------
// GET /api/monitors/:id
router.get(
  '/:id',
  monitorIdParam,
  handleValidationErrors,
  getMonitor
);

// -------------------------------------------------------
// PUT /api/monitors/:id
router.put(
  '/:id',
  monitorIdParam,
  monitorBodyValidators,
  handleValidationErrors,
  updateMonitor
);

// -------------------------------------------------------
// DELETE /api/monitors/:id   (also removes its CheckResults)
router.delete(
  '/:id',
  monitorIdParam,
  handleValidationErrors,
  deleteMonitor
);

// -------------------------------------------------------
// PATCH /api/monitors/:id/toggle
router.patch(
  '/:id/toggle',
  monitorIdParam,
  handleValidationErrors,
  toggleMonitor
);

// -------------------------------------------------------
// POST /api/monitors/:id/check   manual check trigger
router.post(
  '/:id/check',
  monitorIdParam,
  handleValidationErrors,
  checkMonitorManual
);

// -------------------------------------------------------
// GET /api/monitors/:id/results?limit=50 (max 200)
router.get(
  '/:id/results',
  monitorIdParam,
  handleValidationErrors,
  getMonitorResults
);

// -------------------------------------------------------
// GET /api/monitors/:id/stats
router.get(
  '/:id/stats',
  monitorIdParam,
  handleValidationErrors,
  getMonitorStats
);

// -------------------------------------------------------
// GET /api/dashboard/summary
router.get(
  '/dashboard/summary',
  getDashboardSummary
);

module.exports = router;
