import request from 'supertest';
import { createApp } from '../app';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';

const app = createApp();

describe('Auth Endpoints Validation & Security', () => {
  it('POST /api/auth/login should reject empty credentials with 400', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/auth/register should reject missing fields with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'test@example.com' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/dashboard should reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('No token provided');
  });

  it('GET /api/dashboard should reject forged or invalid tokens with 401', async () => {
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', 'Bearer invalid_forged_token_12345');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid or expired');
  });

  it('GET /api/pkm/progress should reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/pkm/progress');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
