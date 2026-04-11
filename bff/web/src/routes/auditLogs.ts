import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const MEDICAL_SERVICE = process.env.MEDICAL_SERVICE_URL;

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const qs = new URLSearchParams();
  if (req.query.resource) qs.append('resource', req.query.resource as string);
  if (req.query.startDate) qs.append('startDate', req.query.startDate as string);
  if (req.query.endDate) qs.append('endDate', req.query.endDate as string);
  if (req.query.limit) qs.append('limit', req.query.limit as string);
  const qsStr = qs.toString() ? `?${qs.toString()}` : '';
  const result = await apiCall('GET', `${MEDICAL_SERVICE}/api/audit-logs${qsStr}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

export default router;
