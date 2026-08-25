const request = require('supertest');
require('./setup');
const app = require('../src/app');

describe('Auth flow', () => {
  const creds = { name: 'Ada Lovelace', email: 'ada@example.com', password: 'supersecret123' };

  it('registers and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(creds);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
  });

  it('rejects duplicate registration', async () => {
    await request(app).post('/api/auth/register').send(creds);
    const res = await request(app).post('/api/auth/register').send(creds);
    expect(res.status).toBe(409);
  });

  it('blocks document routes without a token', async () => {
    const res = await request(app).get('/api/documents');
    expect(res.status).toBe(401);
  });
});
