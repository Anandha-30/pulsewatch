const http = require('http');
const https = require('https');

/**
 * Ping a URL and return the check result.
 * @param {string} url - The URL to ping
 * @param {string} method - 'GET' or 'HEAD'
 * @param {number} expectedStatus - The expected HTTP status code for "up"
 * @returns {Promise<{status: string, statusCode?: number, responseTimeMs?: number, errorMessage?: string}>}
 */
const ping = (url, method = 'GET', expectedStatus = 200) => {
  return new Promise((resolve) => {
    const start = Date.now();
    const lib = url.startsWith('https:') ? https : http;

    const req = lib.request(
      url,
      { method, timeout: 10000 },
      (res) => {
        const responseTimeMs = Date.now() - start;
        const status = res.statusCode === expectedStatus ? 'up' : 'down';
        resolve({
          status,
          statusCode: res.statusCode,
          responseTimeMs,
        });
        res.resume(); // discard the response body
      }
    );

    req.on('error', (err) => {
      resolve({
        status: 'down',
        errorMessage: err.message,
      });
    });

    req.on('timeout', () => {
      req.destroy(new Error('Request timed out'));
    });
  });
};

module.exports = { ping };
