import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const APPOINTMENT_SERVICE = process.env.APPOINTMENT_SERVICE_URL;

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${APPOINTMENT_SERVICE}/api/appointments`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.get('/patient/:patientId', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${APPOINTMENT_SERVICE}/api/appointments/patient/${req.params.patientId}`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.get('/doctor/:doctorId', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${APPOINTMENT_SERVICE}/api/appointments/doctor/${req.params.doctorId}`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.post('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('POST', `${APPOINTMENT_SERVICE}/api/appointments`, req.body, token);

  if (result.success) {
    return res.status(201).json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.put('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${APPOINTMENT_SERVICE}/api/appointments/${req.params.id}`, req.body, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.put('/:id/status', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${APPOINTMENT_SERVICE}/api/appointments/${req.params.id}/status`, req.body, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.delete('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('DELETE', `${APPOINTMENT_SERVICE}/api/appointments/${req.params.id}`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

export default router;
