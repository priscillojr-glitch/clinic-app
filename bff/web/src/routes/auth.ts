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
// Reset patient password by email (find existing auth user or create one)
// MUST be defined before PUT /users/:id to avoid :id matching "reset-by-email"
router.put('/users/reset-by-email', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const { email, password, firstName, lastName, phone } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  // Find existing auth user by email
  const usersResult = await apiCall('GET', `${AUTH_SERVICE}/api/auth/users?role=patient`, null, token);
  if (!usersResult.success) {
    return res.status(usersResult.status!).json({ message: usersResult.error });
  }

  const existingUser = usersResult.data.find((u: any) => u.email?.toLowerCase() === email.toLowerCase());

  if (existingUser) {
    // Update password of existing user
    const updateResult = await apiCall('PUT', `${AUTH_SERVICE}/api/auth/users/${existingUser._id}`, { password }, token);
    if (updateResult.success) {
      return res.json({ message: 'Password reset successfully', userId: existingUser._id });
    }
    return res.status(updateResult.status!).json({ message: updateResult.error });
  } else {
    // Create new patient auth account
    const createResult = await apiCall('POST', `${AUTH_SERVICE}/api/auth/users`, {
      firstName: firstName || 'Patient',
      lastName: lastName || '',
      email,
      password,
      phone: phone || '',
      role: 'patient',
    }, token);
    if (createResult.success) {
      return res.status(201).json({ message: 'Patient account created and password set', userId: createResult.data?.user?.id });
    }
    return res.status(createResult.status!).json({ message: createResult.error });
  }
});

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
