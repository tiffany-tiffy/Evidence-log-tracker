import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';

const { default: request } = await import('supertest');
const { default: mongoose } = await import('mongoose');
const { default: app } = await import('../app.js');

const DB = process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/evidence_test';

describe('Evidence Log Tracker API', () => {
  let tokenA;
  let tokenB;

  before(async () => {
    await mongoose.connect(DB);
    await mongoose.connection.dropDatabase();
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('health check works', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('registers a user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send({ username: 'alice', password: 'secret1' });
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    tokenA = res.body.token;
  });

  it('rejects a duplicate username (any letter case)', async () => {
    const res = await request(app).post('/api/auth/register').send({ username: 'ALICE', password: 'secret1' });
    assert.equal(res.status, 409);
  });

  it('rejects a short password', async () => {
    const res = await request(app).post('/api/auth/register').send({ username: 'bob', password: '123' });
    assert.equal(res.status, 400);
  });

  it('logs in with the right password only', async () => {
    const good = await request(app).post('/api/auth/login').send({ username: 'alice', password: 'secret1' });
    assert.equal(good.status, 200);
    const bad = await request(app).post('/api/auth/login').send({ username: 'alice', password: 'wrong' });
    assert.equal(bad.status, 401);
  });

  it('blocks evidence routes without a token', async () => {
    const res = await request(app).get('/api/evidence');
    assert.equal(res.status, 401);
  });

  it('creates evidence with an automatic ID and custody log', async () => {
    const res = await request(app)
      .post('/api/evidence')
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ description: 'Blood sample', collectedBy: 'Alice', date: '2026-12-17' });
    assert.equal(res.status, 201);
    assert.equal(res.body.id, 'EV-001');
    assert.equal(res.body.status, 'Collected');
    assert.equal(res.body.custody.length, 1);
  });

  it('validates required fields', async () => {
    const res = await request(app)
      .post('/api/evidence')
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ description: '' });
    assert.equal(res.status, 400);
  });

  it('changes status and extends the chain of custody', async () => {
    const res = await request(app)
      .patch('/api/evidence/EV-001/status')
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ status: 'In Lab' });
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'In Lab');
    assert.equal(res.body.custody.length, 2);
  });

  it('rejects an invalid status', async () => {
    const res = await request(app)
      .patch('/api/evidence/EV-001/status')
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ status: 'Lost' });
    assert.equal(res.status, 400);
  });

  it('keeps each user data private', async () => {
    const reg = await request(app).post('/api/auth/register').send({ username: 'bobby', password: 'secret2' });
    tokenB = reg.body.token;

    const list = await request(app).get('/api/evidence').set('Authorization', 'Bearer ' + tokenB);
    assert.equal(list.body.length, 0);

    const del = await request(app).delete('/api/evidence/EV-001').set('Authorization', 'Bearer ' + tokenB);
    assert.equal(del.status, 404);
  });

  it('deletes evidence', async () => {
    const res = await request(app).delete('/api/evidence/EV-001').set('Authorization', 'Bearer ' + tokenA);
    assert.equal(res.status, 200);
    const list = await request(app).get('/api/evidence').set('Authorization', 'Bearer ' + tokenA);
    assert.equal(list.body.length, 0);
  });

  it('never reuses an ID after a delete', async () => {
    const res = await request(app)
      .post('/api/evidence')
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ description: 'Fingerprint card', collectedBy: 'Alice' });
    assert.equal(res.body.id, 'EV-002');
  });
});
