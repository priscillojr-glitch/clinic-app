import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const MEDICAL_SERVICE = process.env.MEDICAL_SERVICE_URL;

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${MEDICAL_SERVICE}/api/medical-records`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.get('/patient/:patientId', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${MEDICAL_SERVICE}/api/medical-records/patient/${req.params.patientId}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.get('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${MEDICAL_SERVICE}/api/medical-records/${req.params.id}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.post('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('POST', `${MEDICAL_SERVICE}/api/medical-records`, req.body, token);
  if (result.success) return res.status(201).json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.put('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${MEDICAL_SERVICE}/api/medical-records/${req.params.id}`, req.body, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.delete('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('DELETE', `${MEDICAL_SERVICE}/api/medical-records/${req.params.id}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

export default router;
