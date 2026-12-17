const axios = require('axios');
const Monitor = require('../models/Monitor');
const CheckResult = require('../models/CheckResult');

/**
 * Perform a single check on a monitor.
 * @param {Object} monitor - The monitor document
 * @returns {Promise<void>}
 * Never throws – always records a CheckResult (status down on error) and updates lastStatus/lastCheckedAt.
 */
const checkMonitor = async (monitor) => {
  let responseTimeMs = null;
  let status;
  let statusCode = null;
  let errorMessage = null;

  try {
    // Record the start time; axios resolves with the response (any status) because validateStatus is always true.
    const start = Date.now();
    const response = await axios({
      method: monitor.method,
      url: monitor.url,
      timeout: 5000, // 5 seconds
      validateStatus: () => true, // accept any HTTP status so we can compare to expectedStatus
    });
    responseTimeMs = Date.now() - start;
    statusCode = response.status;
    status = (statusCode === monitor.expectedStatus) ? 'up' : 'down';
    if (status === 'down') {
      errorMessage = `HTTP ${statusCode}, expected ${monitor.expectedStatus}`;
    }
  } catch (err) {
    status = 'down';
    errorMessage = err.message || 'unknown network error';
  }

  // Save the result (this also never throws for the check itself,
  // but DB errors would throw – callers are expected to handle them).
  await CheckResult.create({
    monitor: monitor._id,
    status,
    statusCode,
    responseTimeMs,
    errorMessage,
  });

  // Update monitor fields
  await Monitor.findByIdAndUpdate(monitor._id, {
    lastStatus: status,
    lastCheckedAt: new Date(),
  });
};

module.exports = { checkMonitor };