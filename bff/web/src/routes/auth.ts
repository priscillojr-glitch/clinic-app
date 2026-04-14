import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const AUTH_SERVICE = process.env.AUTH_SERVICE_URL;

// Register
router.post('/register', async (req: Request, res: Response) => {
  // Require loginId for registration
  const { loginId, ...rest } = req.body;
  if (!loginId) {
    return res.status(400).json({ message: 'Login ID is required' });
  }
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/register`, { loginId, ...rest });

  if (result.success) {
    return res.status(201).json(result.data);
  }

  res.status(result.status!).json({ message: result.error });
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  // Require loginId for login
  const { loginId, password } = req.body;
  if (!loginId || !password) {
    return res.status(400).json({ message: 'Login ID and password are required' });
  }
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/login`, { loginId, password });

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
// Change password (logged-in user)
router.put('/change-password', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('PUT', `${AUTH_SERVICE}/api/auth/change-password`, req.body, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Forgot password (public)
router.post('/forgot-password', async (req: Request, res: Response) => {
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/forgot-password`, req.body);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Validate reset token (public)
router.get('/reset-password/:token', async (req: Request, res: Response) => {
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/reset-password/${req.params.token}`);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Reset password with token (public)
router.post('/reset-password/:token', async (req: Request, res: Response) => {
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/reset-password/${req.params.token}`, req.body);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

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

// ── Clinic routes ────────────────────────────────────────────────────────────

// Register new clinic (public)
router.post('/clinics/register', async (req: Request, res: Response) => {
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/clinics/register`, req.body);
  if (result.success) return res.status(201).json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Get my clinics
router.get('/clinics/my-clinics', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics/my-clinics`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Select clinic — issue clinic-scoped JWT
router.post('/clinics/select-clinic', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/clinics/select-clinic`, req.body, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// List all clinics (super-admin)
router.get('/clinics', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Super-admin dashboard stats
router.get('/clinics/stats', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics/stats`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Super-admin staff list
router.get('/clinics/staff', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics/staff`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Public: get clinic name (for patient registration page, no auth needed)
router.get('/clinics/public/:id', async (req: Request, res: Response) => {
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics/public/${req.params.id}`);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Validate invitation token (public)
router.get('/clinics/invitations/:token', async (req: Request, res: Response) => {
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics/invitations/${req.params.token}`);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Accept invitation (public)
router.post('/clinics/invitations/:token/accept', async (req: Request, res: Response) => {
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/clinics/invitations/${req.params.token}/accept`, req.body);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Get single clinic
router.get('/clinics/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics/${req.params.id}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Update clinic
router.put('/clinics/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('PUT', `${AUTH_SERVICE}/api/auth/clinics/${req.params.id}`, req.body, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Deactivate clinic (super-admin)
router.delete('/clinics/:id', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('DELETE', `${AUTH_SERVICE}/api/auth/clinics/${req.params.id}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Invite user to clinic
router.post('/clinics/:id/invite', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('POST', `${AUTH_SERVICE}/api/auth/clinics/${req.params.id}/invite`, req.body, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// List pending invitations for a clinic
router.get('/clinics/:id/invitations', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics/${req.params.id}/invitations`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Cancel an invitation
router.delete('/clinics/:id/invitations/:invitationId', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('DELETE', `${AUTH_SERVICE}/api/auth/clinics/${req.params.id}/invitations/${req.params.invitationId}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// Remove member from clinic
router.delete('/clinics/:id/members/:userId', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('DELETE', `${AUTH_SERVICE}/api/auth/clinics/${req.params.id}/members/${req.params.userId}`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

// List clinic members
router.get('/clinics/:id/members', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  const result = await apiCall('GET', `${AUTH_SERVICE}/api/auth/clinics/${req.params.id}/members`, null, token);
  if (result.success) return res.json(result.data);
  res.status(result.status!).json({ message: result.error });
});

export default router;
