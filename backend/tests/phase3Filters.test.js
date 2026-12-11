const request = require('supertest');
const app = require('../src/app');
const { buildDateRangeQuery } = require('../src/utils/dateFilter');

describe('Phase 3 Historical Filters & Auth Guards', () => {
  test('GET /api/reports/dashboard rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/reports/dashboard?financialYear=2025-26');
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/farmers/:id/ledger rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/farmers/507f1f77bcf86cd799439011/ledger?seasonId=507f1f77bcf86cd799439012');
    expect(res.statusCode).toBe(401);
  });

  test('buildDateRangeQuery handles empty and invalid financialYear safely', () => {
    expect(buildDateRangeQuery({ financialYear: 'invalid' })).toBeNull();
    expect(buildDateRangeQuery({})).toBeNull();
  });
});
