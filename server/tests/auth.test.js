const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

describe('Auth API (/api/auth)', () => {
  const userPayload = {
    name: 'Test Shop',
    email: 'owner@testshop.com',
    password: 'password123',
  };

  it('registers a new user and returns JWT + user without password', async () => {
    const res = await request(app).post('/api/auth/register').send(userPayload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe(userPayload.email);
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send(userPayload);
    const res = await request(app).post('/api/auth/register').send(userPayload);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('DUPLICATE_EMAIL');
  });

  it('returns 400 VALIDATION_ERROR on invalid registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.length).toBe(3);
  });

  it('logs in with valid credentials and rejects wrong password', async () => {
    await request(app).post('/api/auth/register').send(userPayload);

    const badRes = await request(app).post('/api/auth/login').send({
      email: userPayload.email,
      password: 'wrongpassword',
    });
    expect(badRes.status).toBe(401);
    expect(badRes.body.error.code).toBe('INVALID_CREDENTIALS');

    const okRes = await request(app).post('/api/auth/login').send({
      email: userPayload.email,
      password: userPayload.password,
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.token).toBeTruthy();
  });

  it('fetches /me with valid token and rejects missing/expired tokens', async () => {
    const reg = await request(app).post('/api/auth/register').send(userPayload);
    const token = reg.body.data.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(userPayload.email);

    const noAuth = await request(app).get('/api/auth/me');
    expect(noAuth.status).toBe(401);

    const expiredToken = jwt.sign(
      { sub: reg.body.data.user.id },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expRes.status).toBe(401);
    expect(expRes.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('acknowledges logout when authenticated', async () => {
    const reg = await request(app).post('/api/auth/register').send(userPayload);
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${reg.body.data.token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
