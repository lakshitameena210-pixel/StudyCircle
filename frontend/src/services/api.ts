
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://studycircle-backend-7n1u.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token to protected API requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('studycircle_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
