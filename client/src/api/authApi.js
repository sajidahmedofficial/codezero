import axiosClient from './axiosClient';

export async function registerRequest(payload) {
  const { data } = await axiosClient.post('/auth/register', payload);
  return data.data;
}

export async function loginRequest(payload) {
  const { data } = await axiosClient.post('/auth/login', payload);
  return data.data;
}

export async function logoutRequest() {
  const { data } = await axiosClient.post('/auth/logout');
  return data.data;
}

export async function fetchMeRequest() {
  const { data } = await axiosClient.get('/auth/me');
  return data.data.user;
}
