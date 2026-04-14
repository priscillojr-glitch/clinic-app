import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { apiCall } from './utils/apiClient';

import authRoutes from './routes/auth';
import patientRoutes from './routes/patients';
import appointmentRoutes from './routes/appointments';
import billingRoutes from './routes/billing';
import medicalRecordRoutes from './routes/medicalRecords';
import prescriptionRoutes from './routes/prescriptions';
import labResultRoutes from './routes/labResults';
import scheduleRoutes from './routes/schedules';
import inventoryRoutes from './routes/inventory';
import notificationRoutes from './routes/notifications';
import auditLogRoutes from './routes/auditLogs';
import analyticsRoutes from './routes/analytics';

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Audit logging middleware — logs mutations (POST/PUT/DELETE) to audit-logs
const RESOURCE_MAP: Record<string, string> = {
  patients: 'patient', appointments: 'appointment', billing: 'billing',
  'medical-records': 'medical-record', prescriptions: 'prescription',
  'lab-results': 'lab-result', inventory: 'inventory', auth: 'auth',
  schedules: 'schedule', notifications: 'notification',
};

app.use((req: Request, res: Response, next: NextFunction) => {
  if (!['POST', 'PUT', 'DELETE'].includes(req.method) || req.originalUrl?.includes('/audit-logs')) {
    return next();
  }

  res.on('finish', () => {
    if (res.statusCode >= 400) return;

    try {
      const token = req.headers.authorization?.split(' ')[1];
      let userEmail = '';
      let userRole = '';
      let userId = '';

      if (token) {
        try {
          const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
          userEmail = payload.email || '';
          userRole = payload.role || '';
          userId = payload.id || '';
          const clinicId = payload.clinicId || '';
          Object.assign(req, { _auditClinicId: clinicId });
        } catch { /* ignore token decode errors */ }
      }

      const pathSegments = (req.originalUrl || req.path).replace(/^\/api\//, '').split('/').filter(Boolean);
      const resource = RESOURCE_MAP[pathSegments[0]] || pathSegments[0] || 'unknown';
      const resourceId = pathSegments.length > 1 ? pathSegments[1].split('?')[0] : '';

      let action = 'CREATE';
      if (req.method === 'PUT') action = 'UPDATE';
      else if (req.method === 'DELETE') action = 'DELETE';
      if (req.originalUrl.includes('/login')) { action = 'LOGIN'; userEmail = userEmail || req.body?.email || ''; }
      if (req.originalUrl.includes('/register')) action = 'CREATE';

      const MEDICAL_SERVICE = process.env.MEDICAL_SERVICE_URL;

      // Build sanitized details: strip sensitive fields then serialize body
      const SENSITIVE_FIELDS = ['password', 'newPassword', 'currentPassword', 'token', 'secret'];
      let detailsPayload: Record<string, any> | undefined;
      if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
        detailsPayload = { ...req.body };
        for (const field of SENSITIVE_FIELDS) {
          if (detailsPayload && field in detailsPayload) detailsPayload[field] = '[REDACTED]';
        }
      }
      const details = detailsPayload
        ? JSON.stringify(detailsPayload)
        : `${req.method} ${req.originalUrl || req.path}`;

      apiCall('POST', `${MEDICAL_SERVICE}/api/audit-logs`, {
        action,
        resource,
        resourceId,
        ...(userId ? { userId } : {}),
        ...((req as any)._auditClinicId ? { clinicId: (req as any)._auditClinicId } : {}),
        userEmail,
        userRole,
        method: req.method,
        path: req.originalUrl || req.path,
        statusCode: res.statusCode,
        details,
        timestamp: new Date(),
      }).catch(() => { /* fire and forget */ });
    } catch { /* never let audit logging break requests */ }
  });

  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/lab-results', labResultRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ message: 'Web BFF is running' });
});

// Error handling
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Web BFF running on port ${PORT}`);
});
