import request from 'supertest';
import { createApp } from '../app';

const app = createApp();

describe('API Health & Public Endpoints', () => {
  it('GET /api/health should return status healthy', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.app).toBe('TechPulse AI API');
  });

  it('GET /api/news/categories should return tech categories list', async () => {
    const res = await request(app).get('/api/news/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.categories)).toBe(true);
    expect(res.body.categories).toContain('Artificial Intelligence');
    expect(res.body.categories).toContain('Generative AI');
    expect(res.body.categories).toContain('Software Engineering');
  });

  it('GET /api/unknown-endpoint should return 404', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
