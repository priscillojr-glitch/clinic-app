import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const AUTH_SERVICE = process.env.AUTH_SERVICE_URL;

// Register
router.post('/register', async (req: Request, res: Response) => {
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/register`, req.body);

  if (result.success) {
    return res.status(201).json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/login`, req.body);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

// Get users filtered by role
router.get('/users', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const queryStr = req.query.role ? `?role=${req.query.role}` : '';
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/users${queryStr}`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

// Get current user
router.get('/me', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/me`, null, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

// Admin-only: create user (any role)
router.post('/users/create', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/users`, req.body, token);

  if (result.success) {
    return res.status(201).json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

// Admin-only: update user
router.put('/users/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const result = await apiCall('PUT', `${AUTH_SERVICE}/api/auth/users/${req.params.id}`, req.body, token);

  if (result.success) {
    return res.json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

export default router;
