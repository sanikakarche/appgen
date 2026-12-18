import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://appgen-7ydm.vercel.app/api'
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Stale or invalid token: clear it once and reload so auto-login gets a fresh one
    if (
      typeof window !== 'undefined' &&
      err.response?.status === 401 &&
      localStorage.getItem('token') &&
      !sessionStorage.getItem('reloaded-after-401')
    ) {
      sessionStorage.setItem('reloaded-after-401', '1');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload();
    }
    return Promise.reject(err);
  }
);

export default api;