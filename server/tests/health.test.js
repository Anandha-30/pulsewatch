const request = require('supertest');
const app = require('../app');

describe('GET /api/health', () => {
  it('should return health status', async () => {
    const response = await request(app).get('/api/health');
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('message', 'PulseWatch API is healthy');
  });
});