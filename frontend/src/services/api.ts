import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests (uses clinic-scoped token, or pending temp token during clinic selection)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('pendingToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authService = {
  register: (data: any): Promise<AxiosResponse> => api.post('/auth/register', data),
  login: (data: { loginId: string; password: string }): Promise<AxiosResponse> => api.post('/auth/login', data),
  getCurrentUser: (): Promise<AxiosResponse> => api.get('/auth/me'),
  getUsers: (role?: string): Promise<AxiosResponse> => api.get(`/auth/users${role ? `?role=${role}` : ''}`),
  getDoctors: (): Promise<AxiosResponse> => api.get('/auth/users?role=doctor'),
  createUser: (data: any): Promise<AxiosResponse> => api.post('/auth/users/create', data),
  updateUser: (id: string, data: any): Promise<AxiosResponse> => api.put(`/auth/users/${id}`, data),
  resetPasswordByEmail: (data: any): Promise<AxiosResponse> => api.put('/auth/users/reset-by-email', data),
  changePassword: (data: { currentPassword: string; newPassword: string }): Promise<AxiosResponse> => api.put('/auth/change-password', data),
  forgotPassword: (email: string): Promise<AxiosResponse> => api.post('/auth/forgot-password', { email }),
  validateResetToken: (token: string): Promise<AxiosResponse> => api.get(`/auth/reset-password/${token}`),
  resetPassword: (token: string, newPassword: string): Promise<AxiosResponse> => api.post(`/auth/reset-password/${token}`, { newPassword }),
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

// Clinic endpoints
export const clinicService = {
  register: (data: { clinic: any; admin: any }): Promise<AxiosResponse> => api.post('/auth/clinics/register', data),
  getMyClinics: (): Promise<AxiosResponse> => api.get('/auth/clinics/my-clinics'),
  selectClinic: (clinicId: string): Promise<AxiosResponse> => api.post('/auth/clinics/select-clinic', { clinicId }),
  getAll: (): Promise<AxiosResponse> => api.get('/auth/clinics'),
  getById: (id: string): Promise<AxiosResponse> => api.get(`/auth/clinics/${id}`),
  getPublicInfo: (id: string): Promise<AxiosResponse> => api.get(`/auth/clinics/public/${id}`),
  update: (id: string, data: any): Promise<AxiosResponse> => api.put(`/auth/clinics/${id}`, data),
  deactivate: (id: string): Promise<AxiosResponse> => api.delete(`/auth/clinics/${id}`),
  invite: (id: string, data: { email: string; role: string }): Promise<AxiosResponse> => api.post(`/auth/clinics/${id}/invite`, data),
  getInvitations: (id: string): Promise<AxiosResponse> => api.get(`/auth/clinics/${id}/invitations`),
  cancelInvitation: (clinicId: string, invitationId: string): Promise<AxiosResponse> => api.delete(`/auth/clinics/${clinicId}/invitations/${invitationId}`),
  validateInvitation: (token: string): Promise<AxiosResponse> => api.get(`/auth/clinics/invitations/${token}`),
  acceptInvitation: (token: string, data: { firstName: string; lastName: string; password: string; phone: string }): Promise<AxiosResponse> => api.post(`/auth/clinics/invitations/${token}/accept`, data),
  removeMember: (id: string, userId: string): Promise<AxiosResponse> => api.delete(`/auth/clinics/${id}/members/${userId}`),
  getMembers: (id: string): Promise<AxiosResponse> => api.get(`/auth/clinics/${id}/members`),
  getStats: (): Promise<AxiosResponse> => api.get('/auth/clinics/stats'),
  getStaff: (): Promise<AxiosResponse> => api.get('/auth/clinics/staff'),
};

export default api;
