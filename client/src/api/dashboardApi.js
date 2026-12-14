import axiosClient from './axiosClient';

export async function fetchDashboard() {
  const { data } = await axiosClient.get('/dashboard');
  return data.data;
}
