import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const PATIENT_SERVICE = process.env.PATIENT_SERVICE_URL;
const AUTH_SERVICE = process.env.AUTH_SERVICE_URL;

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const qs = req.query.includeInactive === 'true' ? '?includeInactive=true' : '';
  const result = await apiCall('GET', `${PATIENT_SERVICE}/api/patients${qs}`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.get('/me', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${PATIENT_SERVICE}/api/patients/me`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.get('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${PATIENT_SERVICE}/api/patients/${req.params.id}`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.post('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];

  const { password, firstName, lastName, email, loginId, phone, clinicId, ...patientData } = req.body;

  // Step 1: Create a User account in auth-service so the patient can log in
  let userId: string | undefined;
  if (loginId && password) {
    const userResult = await apiCall('POST', `${AUTH_SERVICE}/api/auth/register`, {
      firstName,
      lastName,
      email,
      loginId,
      password,
      phone,
      role: 'patient',
      clinicId, // Ensure clinicId is forwarded to auth-service
    });

    if (!userResult.success) {
      return res.status(userResult.status!).json({ message: userResult.error || 'Failed to create user account' });
    }
    userId = userResult.data?.user?.id;
  }

  // Step 2: Create the Patient record in patient-service
  const result = await apiCall('POST', `${PATIENT_SERVICE}/api/patients`, {
    ...patientData,
    firstName,
    lastName,
    email,
    phone,
    userId,
  }, token);

  if (result.success) {
    return res.status(201).json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.put('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${PATIENT_SERVICE}/api/patients/${req.params.id}`, req.body, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.delete('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('DELETE', `${PATIENT_SERVICE}/api/patients/${req.params.id}`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

export default router;
