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
  createUser: (data: any): Promise<AxiosResponse> => api.post('/auth/users/create', data),
  updateUser: (id: string, data: any): Promise<AxiosResponse> => api.put(`/auth/users/${id}`, data),
  resetPasswordByEmail: (data: any): Promise<AxiosResponse> => api.put('/auth/users/reset-by-email', data),
};

// Patient endpoints
export const patientService = {
  getAll: (): Promise<AxiosResponse> => api.get('/patients'),
  getAllIncludingInactive: (): Promise<AxiosResponse> => api.get('/patients?includeInactive=true'),
  getMe: (): Promise<AxiosResponse> => api.get('/patients/me'),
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
  updateStatus: (id: string, status: string): Promise<AxiosResponse> => api.put(`/appointments/${id}/status`, { status }),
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

// Medical Records endpoints
export const medicalRecordService = {
  getAll: (): Promise<AxiosResponse> => api.get('/medical-records'),
  getByPatient: (patientId: string): Promise<AxiosResponse> => api.get(`/medical-records/patient/${patientId}`),
  getById: (id: string): Promise<AxiosResponse> => api.get(`/medical-records/${id}`),
  create: (data: any): Promise<AxiosResponse> => api.post('/medical-records', data),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/medical-records/${id}`, data),
  delete: (id: string): Promise<AxiosResponse> => api.delete(`/medical-records/${id}`),
};

// Prescription endpoints
export const prescriptionService = {
  getAll: (): Promise<AxiosResponse> => api.get('/prescriptions'),
  getByPatient: (patientId: string): Promise<AxiosResponse> => api.get(`/prescriptions/patient/${patientId}`),
  getById: (id: string): Promise<AxiosResponse> => api.get(`/prescriptions/${id}`),
  create: (data: any): Promise<AxiosResponse> => api.post('/prescriptions', data),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/prescriptions/${id}`, data),
  delete: (id: string): Promise<AxiosResponse> => api.delete(`/prescriptions/${id}`),
};

// Lab Results endpoints
export const labResultService = {
  getAll: (): Promise<AxiosResponse> => api.get('/lab-results'),
  getByPatient: (patientId: string): Promise<AxiosResponse> => api.get(`/lab-results/patient/${patientId}`),
  getById: (id: string): Promise<AxiosResponse> => api.get(`/lab-results/${id}`),
  create: (data: any): Promise<AxiosResponse> => api.post('/lab-results', data),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/lab-results/${id}`, data),
  delete: (id: string): Promise<AxiosResponse> => api.delete(`/lab-results/${id}`),
};

// Schedule endpoints
export const scheduleService = {
  getAll: (): Promise<AxiosResponse> => api.get('/schedules'),
  getByDoctor: (doctorId: string): Promise<AxiosResponse> => api.get(`/schedules/doctor/${doctorId}`),
  create: (data: any): Promise<AxiosResponse> => api.post('/schedules', data),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/schedules/${id}`, data),
  delete: (id: string): Promise<AxiosResponse> => api.delete(`/schedules/${id}`),
};

// Inventory endpoints
export const inventoryService = {
  getAll: (category?: string): Promise<AxiosResponse> => api.get(`/inventory${category ? `?category=${category}` : ''}`),
  getById: (id: string): Promise<AxiosResponse> => api.get(`/inventory/${id}`),
  create: (data: any): Promise<AxiosResponse> => api.post('/inventory', data),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/inventory/${id}`, data),
  restock: (id: string, quantity: number): Promise<AxiosResponse> => api.post(`/inventory/${id}/restock`, { quantity }),
  delete: (id: string): Promise<AxiosResponse> => api.delete(`/inventory/${id}`),
};

// Notification endpoints
export const notificationService = {
  getAll: (): Promise<AxiosResponse> => api.get('/notifications'),
  getUnreadCount: (): Promise<AxiosResponse> => api.get('/notifications/unread-count'),
  create: (data: any): Promise<AxiosResponse> => api.post('/notifications', data),
  markRead: (id: string): Promise<AxiosResponse> => api.put(`/notifications/${id}/read`),
  markAllRead: (): Promise<AxiosResponse> => api.put('/notifications/read-all'),
};

// Audit Log endpoints
export const auditLogService = {
  getAll: (params?: { resource?: string; startDate?: string; endDate?: string; limit?: number }): Promise<AxiosResponse> => {
    const qs = new URLSearchParams();
    if (params?.resource) qs.append('resource', params.resource);
    if (params?.startDate) qs.append('startDate', params.startDate);
    if (params?.endDate) qs.append('endDate', params.endDate);
    if (params?.limit) qs.append('limit', String(params.limit));
    const qsStr = qs.toString() ? `?${qs.toString()}` : '';
    return api.get(`/audit-logs${qsStr}`);
  },
};

// Analytics endpoints
export const analyticsService = {
  getOverview: (): Promise<AxiosResponse> => api.get('/analytics'),
};

export default api;
