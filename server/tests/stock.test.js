const request = require('supertest');
const app = require('../src/app');

async function registerAndGetToken(email) {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Shop Owner',
    email,
    password: 'password123',
  });
  return res.body.data.token;
}

describe('Stock Movements & Dashboard API', () => {
  it('records initial stock, stock-in, stock-out, and prevents stock below zero', async () => {
    const token = await registerAndGetToken('stock@shop.com');

    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Coffee Beans',
        sku: 'COF-01',
        category: 'Beverages',
        price: 12,
        quantity: 10,
        lowStockThreshold: 4,
      });
    const productId = created.body.data.product._id;

    // Stock IN (+5 -> 15)
    const inRes = await request(app)
      .post(`/api/products/${productId}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'IN', quantity: 5, note: 'Supplier restock' });
    expect(inRes.status).toBe(201);
    expect(inRes.body.data.product.quantity).toBe(15);

    // Stock OUT (-12 -> 3)
    const outRes = await request(app)
      .post(`/api/products/${productId}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'OUT', quantity: 12, note: 'Wholesale order' });
    expect(outRes.status).toBe(201);
    expect(outRes.body.data.product.quantity).toBe(3);

    // Stock OUT below zero (-5 when only 3 available -> 400)
    const overRes = await request(app)
      .post(`/api/products/${productId}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'OUT', quantity: 5, note: 'Too much' });
    expect(overRes.status).toBe(400);
    expect(overRes.body.error.code).toBe('INSUFFICIENT_STOCK');

    // Movement history should have 3 entries (Initial, IN, OUT)
    const histRes = await request(app)
      .get(`/api/products/${productId}/movements`)
      .set('Authorization', `Bearer ${token}`);
    expect(histRes.status).toBe(200);
    expect(histRes.body.data.movements).toHaveLength(3);
  });

  it('prevents negative stock on two simultaneous stock-out requests', async () => {
    const token = await registerAndGetToken('race@shop.com');

    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Limited Item',
        sku: 'LIM-01',
        category: 'General',
        price: 10,
        quantity: 5,
        lowStockThreshold: 2,
      });
    const productId = created.body.data.product._id;

    // Fire two concurrent stock-out requests of 4 each (total 8 > available 5)
    const [resA, resB] = await Promise.all([
      request(app)
        .post(`/api/products/${productId}/movements`)
        .set('Authorization', `Bearer ${token}`)
        .send({ type: 'OUT', quantity: 4, note: 'Cashier 1' }),
      request(app)
        .post(`/api/products/${productId}/movements`)
        .set('Authorization', `Bearer ${token}`)
        .send({ type: 'OUT', quantity: 4, note: 'Cashier 2' }),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([201, 400]);

    const prodRes = await request(app)
      .get(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(prodRes.body.data.product.quantity).toBe(1);
  });

  it('blocks stock movement on another user product and computes dashboard summary', async () => {
    const token1 = await registerAndGetToken('dash1@shop.com');
    const token2 = await registerAndGetToken('dash2@shop.com');

    const p1 = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        name: 'Tea Pack',
        sku: 'TEA-01',
        category: 'Beverages',
        price: 10,
        quantity: 2,
        lowStockThreshold: 5,
      });

    await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        name: 'Sugar Bag',
        sku: 'SUG-01',
        category: 'Grocery',
        price: 5,
        quantity: 20,
        lowStockThreshold: 5,
      });

    // Cross-user movement blocked
    const crossRes = await request(app)
      .post(`/api/products/${p1.body.data.product._id}/movements`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ type: 'IN', quantity: 5 });
    expect(crossRes.status).toBe(404);

    // Dashboard for user 1: 2 products, value = (10*2) + (5*20) = 120, 1 low stock
    const dashRes = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token1}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.totalProducts).toBe(2);
    expect(dashRes.body.data.totalStockValue).toBe(120);
    expect(dashRes.body.data.lowStockCount).toBe(1);
    expect(dashRes.body.data.lowStockProducts[0].sku).toBe('TEA-01');
  });
});
