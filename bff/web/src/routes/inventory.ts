import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const INVENTORY_SERVICE = process.env.INVENTORY_SERVICE_URL;

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const qs = req.query.category ? `?category=${req.query.category}` : '';
  const lowStock = req.query.lowStock ? `${qs ? '&' : '?'}lowStock=${req.query.lowStock}` : '';
  const result = await apiCall('GET', `${INVENTORY_SERVICE}/api/inventory${qs}${lowStock}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.get('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('GET', `${INVENTORY_SERVICE}/api/inventory/${req.params.id}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.post('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('POST', `${INVENTORY_SERVICE}/api/inventory`, req.body, token);
  if (result.success) return res.status(201).json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.put('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('PUT', `${INVENTORY_SERVICE}/api/inventory/${req.params.id}`, req.body, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.post('/:id/restock', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('POST', `${INVENTORY_SERVICE}/api/inventory/${req.params.id}/restock`, req.body, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

router.delete('/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  const result = await apiCall('DELETE', `${INVENTORY_SERVICE}/api/inventory/${req.params.id}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

export default router;
