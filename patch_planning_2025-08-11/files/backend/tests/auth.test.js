const request = require('supertest');
const { app } = require('../server');

describe('Auth', () => {
  it('rejects invalid login', async () => {
    const res = await request(app).post('/api/login').send({ username: 'x', password: 'y' });
    expect(res.status).toBe(401);
  });
});
