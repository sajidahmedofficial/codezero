const request = require('supertest');
const app = require('../src/app');

async function registerAndGetToken(email, name = 'Shop Owner') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123',
  });
  return res.body.data.token;
}

describe('Products API (/api/products)', () => {
  const sampleProduct = {
    name: 'AA Batteries',
    sku: 'BAT-AA-04',
    category: 'Electronics',
    price: 4.5,
    quantity: 20,
    lowStockThreshold: 5,
  };

  it('creates, lists, updates, and deletes a product', async () => {
    const token = await registerAndGetToken('user1@shop.com');

    // Create
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleProduct);

    expect(createRes.status).toBe(201);
    const productId = createRes.body.data.product._id;
    expect(createRes.body.data.product.sku).toBe('BAT-AA-04');

    // List
    const listRes = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.products).toHaveLength(1);
    expect(listRes.body.data.categories).toEqual(['Electronics']);

    // Update
    const updateRes = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'AA Batteries (Updated)', price: 5.0 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.product.name).toBe('AA Batteries (Updated)');
    expect(updateRes.body.data.product.price).toBe(5.0);

    // Delete
    const delRes = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);

    const getDeleted = await request(app)
      .get(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getDeleted.status).toBe(404);
  });

  it('enforces unique SKU per user, but allows same SKU for different users', async () => {
    const token1 = await registerAndGetToken('owner1@shop.com');
    const token2 = await registerAndGetToken('owner2@shop.com');

    const first = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token1}`)
      .send(sampleProduct);
    expect(first.status).toBe(201);

    const dupSameUser = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token1}`)
      .send(sampleProduct);
    expect(dupSameUser.status).toBe(409);
    expect(dupSameUser.body.error.code).toBe('DUPLICATE_SKU');

    const sameSkuOtherUser = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token2}`)
      .send(sampleProduct);
    expect(sameSkuOtherUser.status).toBe(201);
  });

  it('blocks access to another user product (view, update, delete)', async () => {
    const token1 = await registerAndGetToken('alice@shop.com');
    const token2 = await registerAndGetToken('bob@shop.com');

    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token1}`)
      .send(sampleProduct);
    const productId = created.body.data.product._id;

    const getOther = await request(app)
      .get(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token2}`);
    expect(getOther.status).toBe(404);

    const putOther = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ name: 'Hacked' });
    expect(putOther.status).toBe(404);

    const delOther = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token2}`);
    expect(delOther.status).toBe(404);
  });

  it('supports search, category filter, pagination, and handles invalid IDs + validation errors', async () => {
    const token = await registerAndGetToken('search@shop.com');

    await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Milk 1L', sku: 'MLK-01', category: 'Dairy', price: 2.5, quantity: 10 });
    await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Cheese Block', sku: 'CHS-01', category: 'Dairy', price: 5, quantity: 4 });
    await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Notebook', sku: 'NBK-01', category: 'Stationery', price: 3, quantity: 15 });

    // Search
    const searchRes = await request(app)
      .get('/api/products?search=milk')
      .set('Authorization', `Bearer ${token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.products).toHaveLength(1);
    expect(searchRes.body.data.products[0].sku).toBe('MLK-01');

    // Category + pagination
    const pageRes = await request(app)
      .get('/api/products?category=Dairy&page=1&limit=1')
      .set('Authorization', `Bearer ${token}`);
    expect(pageRes.status).toBe(200);
    expect(pageRes.body.data.products).toHaveLength(1);
    expect(pageRes.body.meta.total).toBe(2);
    expect(pageRes.body.meta.totalPages).toBe(2);

    // Invalid ID
    const badIdRes = await request(app)
      .get('/api/products/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`);
    expect(badIdRes.status).toBe(400);
    expect(badIdRes.body.error.code).toBe('INVALID_ID');

    // Validation error
    const badBodyRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: '', price: -10 });
    expect(badBodyRes.status).toBe(400);
    expect(badBodyRes.body.error.code).toBe('VALIDATION_ERROR');
  });
});
