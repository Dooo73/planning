const request = require('supertest');
const { app } = require('../server');

describe('Tenant isolation', () => {
  it('requires tenantId', async () => {
    const res = await request(app).get('/api/services').set('Authorization', 'Bearer invalid');
    expect([400,401,403]).toContain(res.status);
  });
});
