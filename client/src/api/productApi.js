import axiosClient from './axiosClient';

export async function fetchProducts(params) {
  const { data } = await axiosClient.get('/products', { params });
  return { ...data.data, meta: data.meta };
}

export async function fetchProduct(id) {
  const { data } = await axiosClient.get(`/products/${id}`);
  return data.data.product;
}

export async function createProduct(payload) {
  const { data } = await axiosClient.post('/products', payload);
  return data.data.product;
}

export async function updateProduct(id, payload) {
  const { data } = await axiosClient.put(`/products/${id}`, payload);
  return data.data.product;
}

export async function deleteProduct(id) {
  const { data } = await axiosClient.delete(`/products/${id}`);
  return data.data;
}

export async function createStockMovement(productId, payload) {
  const { data } = await axiosClient.post(`/products/${productId}/movements`, payload);
  return data.data;
}

export async function fetchStockMovements(productId, params) {
  const { data } = await axiosClient.get(`/products/${productId}/movements`, { params });
  return { movements: data.data.movements, meta: data.meta };
}
