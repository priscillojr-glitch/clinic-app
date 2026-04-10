import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const BILLING_SERVICE = process.env.BILLING_SERVICE_URL;

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${BILLING_SERVICE}/api/billing`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.get('/patient/:patientId', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${BILLING_SERVICE}/api/billing/patient/${req.params.patientId}`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.post('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('POST', `${BILLING_SERVICE}/api/billing`, req.body, token);

  if (result.success) {
    return res.status(201).json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.put('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${BILLING_SERVICE}/api/billing/${req.params.id}`, req.body, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

router.post('/:id/payment', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('POST', `${BILLING_SERVICE}/api/billing/${req.params.id}/payment`, req.body, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

export default router;
