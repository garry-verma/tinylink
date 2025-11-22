import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API functions
export const createLink = async (data: { target: string; code?: string }) => {
  const response = await api.post('/api/links', data);
  return response.data;
};

export const getAllLinks = async () => {
  const response = await api.get('/api/links');
  return response.data;
};

export const getLinkByCode = async (code: string) => {
  const response = await api.get(`/api/links/${code}`);
  return response.data;
};

export const deleteLink = async (code: string) => {
  const response = await api.delete(`/api/links/${code}`);
  return response.data;
};

export default api;