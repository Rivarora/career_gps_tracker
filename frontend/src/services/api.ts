import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE });

// Automatically attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If token expires, redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
};

export const resumeAPI = {
  upload: (formData: FormData) => api.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: () => api.get('/resume'),
};

export const skillsAPI = {
  getAll: () => api.get('/skills'),
  add: (data: any) => api.post('/skills', data),
  delete: (id: string) => api.delete(`/skills/${id}`),
};

export const readinessAPI = {
  calculate: () => api.get('/readiness/calculate'),
};

export const aiAPI = {
  generateRoadmap: (data: any) => api.post('/ai/roadmap', data),
  analyzeATS: (data: any) => api.post('/ai/ats', data),
  gapAnalysis: (data: any) => api.post('/ai/gap-analysis', data),
};

export const applicationsAPI = {
  getAll: () => api.get('/applications'),
  add: (data: any) => api.post('/applications', data),
  update: (id: string, data: any) => api.put(`/applications/${id}`, data),
  delete: (id: string) => api.delete(`/applications/${id}`),
};

export default api;