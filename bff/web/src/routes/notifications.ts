import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const MEDICAL_SERVICE = process.env.MEDICAL_SERVICE_URL;

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${MEDICAL_SERVICE}/api/notifications`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.get('/unread-count', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${MEDICAL_SERVICE}/api/notifications/unread-count`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.post('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('POST', `${MEDICAL_SERVICE}/api/notifications`, req.body, token);
  if (result.success) return res.status(201).json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.put('/:id/read', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${MEDICAL_SERVICE}/api/notifications/${req.params.id}/read`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.put('/read-all', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${MEDICAL_SERVICE}/api/notifications/read-all`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

export default router;
