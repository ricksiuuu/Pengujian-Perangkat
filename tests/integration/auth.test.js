const request = require('supertest');
const { createDatabase } = require('../../src/database/db');
const createApp = require('../../src/app');

describe('Integration - Auth', () => {
  let app, db;
  beforeAll(() => { db = createDatabase(); app = createApp(db); });
  afterAll(() => db.close());

  test('POST /register - berhasil', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Andi', email: 'andi@test.com', password: 'pass123' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
  });

  test('POST /register - email duplikat', async () => {
    await request(app).post('/api/auth/register')
      .send({ name: 'Budi', email: 'dup@test.com', password: 'pass123' });
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Cici', email: 'dup@test.com', password: 'pass456' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /register - data tidak lengkap', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ email: 'x@test.com' });
    expect(res.status).toBe(400);
  });

  test('POST /login - berhasil', async () => {
    await request(app).post('/api/auth/register')
      .send({ name: 'Login', email: 'login@test.com', password: 'pass123' });
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'pass123' });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('token');
  });

  test('POST /login - password salah', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  test('GET /me - berhasil dengan token', async () => {
    const loginRes = await request(app).post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'pass123' });
    const token = loginRes.body.data.token;
    const res = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('login@test.com');
  });

  test('GET /api/health - server berjalan', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
