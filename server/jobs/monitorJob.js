const Monitor = require('../models/Monitor');
const CheckResult = require('../models/CheckResult');
const { ping } = require('../services/pingService');

const jobs = new Map();

/**
 * Start a recurring check for a single monitor using setInterval.
 * @param {Object} monitor - The monitor document
 */
const scheduleMonitor = (monitor) => {
  if (jobs.has(monitor._id.toString())) {
    clearInterval(jobs.get(monitor._id.toString()));
  }

  const runCheck = async () => {
    try {
      const result = await ping(monitor.url, monitor.method, monitor.expectedStatus);
      await CheckResult.create({
        monitor: monitor._id,
        status: result.status,
        statusCode: result.statusCode,
        responseTimeMs: result.responseTimeMs,
        errorMessage: result.errorMessage,
      });
      await Monitor.findByIdAndUpdate(monitor._id, {
        lastStatus: result.status,
        lastCheckedAt: new Date(),
      });
    } catch (err) {
      // Fail closed: record the monitor as down on unexpected errors
      await CheckResult.create({
        monitor: monitor._id,
        status: 'down',
        errorMessage: err.message,
      });
      await Monitor.findByIdAndUpdate(monitor._id, {
        lastStatus: 'down',
        lastCheckedAt: new Date(),
      });
    }
  };

  runCheck(); // immediate first check
  const interval = setInterval(runCheck, monitor.intervalMinutes * 60 * 1000);
  jobs.set(monitor._id.toString(), interval);
};

/**
 * Start jobs for all active monitors (call on server startup).
 */
const startAllMonitorJobs = async () => {
  const monitors = await Monitor.find({ isActive: true });
  monitors.forEach(scheduleMonitor);
};

/**
 * Stop and clear a single monitor's job.
 */
const stopMonitorJob = (monitorId) => {
  const id = monitorId.toString();
  if (jobs.has(id)) {
    clearInterval(jobs.get(id));
    jobs.delete(id);
  }
};

/**
 * Stop every running job.
 */
const stopAllMonitorJobs = () => {
  jobs.forEach((interval) => clearInterval(interval));
  jobs.clear();
};

module.exports = {
  scheduleMonitor,
  startAllMonitorJobs,
  stopMonitorJob,
  stopAllMonitorJobs,
};
