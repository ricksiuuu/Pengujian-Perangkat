const request = require('supertest');
const { createDatabase } = require('../../src/database/db');
const createApp = require('../../src/app');

describe('Integration - Tasks', () => {
  let app, db, token, token2;

  beforeAll(async () => {
    db = createDatabase();
    app = createApp(db);

    await request(app).post('/api/auth/register')
      .send({ name: 'User1', email: 'user1@test.com', password: 'pass123' });
    const r1 = await request(app).post('/api/auth/login')
      .send({ email: 'user1@test.com', password: 'pass123' });
    token = r1.body.data.token;

    await request(app).post('/api/auth/register')
      .send({ name: 'User2', email: 'user2@test.com', password: 'pass123' });
    const r2 = await request(app).post('/api/auth/login')
      .send({ email: 'user2@test.com', password: 'pass123' });
    token2 = r2.body.data.token;
  });
  afterAll(() => db.close());

  test('POST /tasks - buat task berhasil', async () => {
    const res = await request(app).post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Buat laporan', priority: 'high' });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Buat laporan');
    expect(res.body.data.status).toBe('todo');
  });

  test('POST /tasks - tanpa token (401)', async () => {
    const res = await request(app).post('/api/tasks')
      .send({ title: 'Task tanpa auth' });
    expect(res.status).toBe(401);
  });

  test('POST /tasks - judul terlalu pendek (400)', async () => {
    const res = await request(app).post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'ab' });
    expect(res.status).toBe(400);
  });

  test('GET /tasks/my - ambil task saya', async () => {
    const res = await request(app).get('/api/tasks/my')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /tasks/stats - statistik task', async () => {
    const res = await request(app).get('/api/tasks/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('total');
    expect(res.body.data).toHaveProperty('done');
  });

  test('PUT /tasks/:id - update status ke done', async () => {
    const create = await request(app).post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task to done' });
    const id = create.body.data.id;
    const res = await request(app).put(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('done');
  });

  test('PUT /tasks/:id - user lain tidak bisa edit (400)', async () => {
    const create = await request(app).post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task milik user1' });
    const id = create.body.data.id;
    const res = await request(app).put(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ status: 'done' });
    expect(res.status).toBe(400);
  });

  test('DELETE /tasks/:id - hapus task berhasil', async () => {
    const create = await request(app).post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task to delete' });
    const id = create.body.data.id;
    const res = await request(app).delete(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
