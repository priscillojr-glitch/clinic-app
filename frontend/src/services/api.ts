import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authService = {
  register: (data: any): Promise<AxiosResponse> => api.post('/auth/register', data),
  login: (data: any): Promise<AxiosResponse> => api.post('/auth/login', data),
  getCurrentUser: (): Promise<AxiosResponse> => api.get('/auth/me'),
  getUsers: (role?: string): Promise<AxiosResponse> => api.get(`/auth/users${role ? `?role=${role}` : ''}`),
  getDoctors: (): Promise<AxiosResponse> => api.get('/auth/users?role=doctor'),
};

// Patient endpoints
export const patientService = {
  getAll: (): Promise<AxiosResponse> => api.get('/patients'),
  getById: (id: string): Promise<AxiosResponse> => api.get(`/patients/${id}`),
  create: (data: any): Promise<AxiosResponse> => api.post('/patients', data),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/patients/${id}`, data),
  delete: (id: string): Promise<AxiosResponse> => api.delete(`/patients/${id}`),
};

// Appointment endpoints
export const appointmentService = {
  getAll: (): Promise<AxiosResponse> => api.get('/appointments'),
  getByPatient: (patientId: string): Promise<AxiosResponse> => api.get(`/appointments/patient/${patientId}`),
  getByDoctor: (doctorId: string): Promise<AxiosResponse> => api.get(`/appointments/doctor/${doctorId}`),
  create: (data: any): Promise<AxiosResponse> => api.post('/appointments', data),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/appointments/${id}`, data),
  delete: (id: string): Promise<AxiosResponse> => api.delete(`/appointments/${id}`),
};

// Billing endpoints
export const billingService = {
  getAll: (): Promise<AxiosResponse> => api.get('/billing'),
  getByPatient: (patientId: string): Promise<AxiosResponse> => api.get(`/billing/patient/${patientId}`),
  create: (data: any): Promise<AxiosResponse> => api.post('/billing', data),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/billing/${id}`, data),
  recordPayment: (id: string, data: any): Promise<AxiosResponse> => api.post(`/billing/${id}/payment`, data),
};

export default api;
