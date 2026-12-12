const request = require('supertest');
const app = require('../src/app');

describe('Auth & Health API', () => {
  test('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/auth/login rejects invalid mobile/password payload', async () => {
    const res = await request(app).post('/api/auth/login').send({
      mobile: '12345',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Validation failed');
  });

  test('GET /api/auth/me rejects missing token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/register is disabled (404)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Owner',
      mobile: '9876543211',
      password: 'password123',
    });
    expect(res.statusCode).toBe(404);
  });

  test('POST /api/master/users rejects unauthenticated requests (401)', async () => {
    const res = await request(app).post('/api/master/users').send({
      name: 'Staff',
      mobile: '9876543211',
      password: 'password123',
    });
    expect(res.statusCode).toBe(401);
  });
});
