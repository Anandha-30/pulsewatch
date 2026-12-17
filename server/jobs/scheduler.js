const Monitor = require('../models/Monitor');
const { checkMonitor } = require('../services/checkService');
const cron = require('node-cron');

// Maximum concurrent checks – prevents runaway Promises when many monitors are due
const MAX_CONCURRENT = 5;

// Count of currently running checks (simple semaphore counter)
let activeChecks = 0;

// Cron job reference so it can be stopped on graceful shutdown
let cronJob = null;

/**
 * Acquire a slot in the concurrency semaphore.
 * @returns {Promise<void>}
 */
const acquire = () => new Promise((resolve) => {
  const tick = () => {
    if (activeChecks < MAX_CONCURRENT) {
      activeChecks++;
      resolve();
    } else {
      setTimeout(tick, 10);
    }
  };
  tick();
});

/**
 * Release a slot in the concurrency semaphore.
 */
const release = () => {
  activeChecks--;
};

/**
 * Worker that performs a single check for a monitor.
 */
const worker = async (monitor) => {
  await acquire();
  try {
    await checkMonitor(monitor);
  } finally {
    release();
  }
};

/**
 * Find all active monitors that are due for a check:
 * lastCheckedAt is null OR older than the monitor's intervalMinutes.
 */
const getDueMonitors = async () => {
  const monitors = await Monitor.find({ isActive: true }).lean();
  const now = Date.now();
  return monitors.filter((m) => {
    if (!m.lastCheckedAt) return true; // never checked
    return now - new Date(m.lastCheckedAt).getTime() >= m.intervalMinutes * 60 * 1000;
  });
};

/**
 * Run checks for all due monitors concurrently (max MAX_CONCURRENT at a time).
 */
const runDueChecks = async () => {
  const due = await getDueMonitors();
  if (due.length === 0) return;

  // Launch all monitors through the semaphore-limited worker, then wait for all to settle
  await Promise.allSettled(due.map((monitor) => worker(monitor)));
};

/**
 * Start the cron job (runs every minute).
 */
const startScheduler = () => {
  if (cronJob) return cronJob;

  cronJob = cron.schedule('*/1 * * * *', async () => {
    try {
      await runDueChecks();
    } catch (err) {
      console.error('Scheduler error:', err.message);
    }
  });

  cronJob.start();
  console.log('Monitor scheduler started (cron every minute)');
};

/**
 * Stop the scheduler (used for graceful shutdown).
 */
const stopScheduler = () => {
  if (cronJob) {
    cronJob.stop();
    cronJob = null;
    console.log('Monitor scheduler stopped');
  }
};

module.exports = {
  startScheduler,
  stopScheduler,
  runDueChecks,
};
