require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../../shared/models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Public register — patients only (requires clinicId)
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, loginId, password, phone, clinicId } = req.body;

    if (!clinicId) {
      return res.status(400).json({ message: 'Clinic context is required. Please use the registration link provided by your clinic.' });
    }

    const Clinic = require('../../shared/models/Clinic');
    const clinic = await Clinic.findById(clinicId);
    if (!clinic || !clinic.isActive) {
      return res.status(400).json({ message: 'Invalid or inactive clinic' });
    }

    if (!loginId) {
      return res.status(400).json({ message: 'Login ID is required' });
    }

    const existingUser = await User.findOne({ loginId });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this login ID' });
    }

    const user = new User({
      firstName,
      lastName,
      email,
      loginId,
      password,
      phone,
      role: 'patient',
      clinics: [{ clinicId }],
      isActive: true,
    });
    if (role !== undefined) user.role = role;
    if (specialization !== undefined) user.specialization = specialization;
    if (licenseNumber !== undefined) user.licenseNumber = licenseNumber;
    if (isActive !== undefined) user.isActive = isActive;
    if (password !== undefined) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      user.password = password;
    }
    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// ...existing code...
router.post('/users', auth, async (req, res) => {
  try {
    const callerRole = req.user.role;
    if (callerRole !== 'admin' && callerRole !== 'super-admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { firstName, lastName, email, loginId, password, phone, role, specialization, licenseNumber } = req.body;

    const validRoles = ['doctor', 'nurse', 'receptionist', 'admin', 'patient'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    if (!loginId) {
      return res.status(400).json({ message: 'Login ID is required' });
    }

    const existingUser = await User.findOne({ loginId });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this login ID' });
    }

    // If creating as a clinic admin, add the new user to the same clinic
    const clinicMembership = (callerRole === 'admin' && req.user.clinicId)
      ? [{ clinicId: req.user.clinicId, role, isActive: true, joinedAt: new Date() }]
      : [];

    const user = new User({
      firstName,
      lastName,
      email,
      loginId,
      password,
      phone,
      role,
      specialization: role === 'doctor' ? specialization : undefined,
      licenseNumber: role === 'doctor' ? licenseNumber : undefined,
      clinics: clinicMembership,
    });

    await user.save();

    res.status(201).json({
      message: `${role} account created successfully`,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        loginId: user.loginId,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin-only: update user (toggle active, change role, etc.)
router.put('/users/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'super-admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { firstName, lastName, phone, role, specialization, licenseNumber, isActive, password } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined) user.role = role;
    if (specialization !== undefined) user.specialization = specialization;
    if (licenseNumber !== undefined) user.licenseNumber = licenseNumber;
    if (isActive !== undefined) user.isActive = isActive;
    if (password !== undefined) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      user.password = password;
    }
    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// ...existing code...
// Login
router.post('/login', async (req, res) => {
  try {
    const { loginId, password } = req.body;

    if (!loginId || !password) {
      return res.status(400).json({ message: 'Login ID and password are required' });
    }

    const user = await User.findOne({ loginId }).populate('clinics.clinicId');
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    if (user.isActive === false) {
      return res.status(403).json({ message: 'Your account has been deactivated. Please contact the clinic.' });
    }

    const userBase = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      loginId: user.loginId,
    };

    // Super-admin: global JWT with no clinic scope
    if (user.role === 'super-admin') {
      const token = jwt.sign(
        { id: user._id, loginId: user.loginId, role: 'super-admin', clinicId: null },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({ message: 'Login successful', token, user: { ...userBase, role: 'super-admin' } });
    }

    // Filter active clinic memberships where the clinic itself is active
    const activeClinicMemberships = (user.clinics || []).filter(
      (m) => m.isActive !== false && m.clinicId && m.clinicId.isActive !== false
    );

    // Multi-clinic: ask frontend to select a clinic
    if (activeClinicMemberships.length > 1) {
      // Issue a short-lived unscoped token used only for the /select-clinic call
      const tempToken = jwt.sign(
        { id: user._id, loginId: user.loginId, role: user.role, _selectClinicOnly: true },
        process.env.JWT_SECRET,
        { expiresIn: '10m' }
      );
      return res.json({
        message: 'Clinic selection required',
        requiresClinicSelection: true,
        tempToken,
        user: { ...userBase, role: user.role },
        clinics: activeClinicMemberships.map((m) => ({
          clinicId: m.clinicId._id,
          clinicDbId: m.clinicId.clinicId,
          name: m.clinicId.name,
          city: m.clinicId.city,
          role: m.role,
        })),
      });
    }

    // Single clinic: issue JWT scoped to that clinic
    if (activeClinicMemberships.length === 1) {
      const membership = activeClinicMemberships[0];
      const token = jwt.sign(
        { id: user._id, loginId: user.loginId, role: membership.role, clinicId: membership.clinicId._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({
        message: 'Login successful',
        token,
        user: { ...userBase, role: membership.role, clinicId: membership.clinicId._id },
      });
    }

    // Legacy / no clinic: issue JWT using user.role (backward compatibility)
    const token = jwt.sign(
      { id: user._id, loginId: user.loginId, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      message: 'Login successful',
      token,
      user: { ...userBase, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      phone: user.phone,
      specialization: user.specialization,
      licenseNumber: user.licenseNumber,
      isActive: user.isActive,
      clinicId: req.user.clinicId || null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get users (filtered by role; scoped to clinic for non-super-admins)
router.get('/users', auth, async (req, res) => {
  try {
    const query = {};
    if (req.query.role) {
      query.role = req.query.role;
    }
    // Scope to clinic unless super-admin
    if (req.user.role !== 'super-admin' && req.user.clinicId) {
      query['clinics.clinicId'] = req.user.clinicId;
      query['clinics.isActive'] = { $ne: false };
    }
    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify token
router.post('/verify', (req, res) => {
  try {
    const { token } = req.body;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ valid: true, decoded });
  } catch (error) {
    res.status(401).json({ valid: false, message: 'Invalid token' });
  }
});

// ── Change password (logged-in user) ─────────────────────────────────────────
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Forgot password (public, sends real email via Ethereal) ───────────────
const nodemailer = require('nodemailer');
let etherealAccount = null;

async function getEtherealTransport() {
  if (!etherealAccount) {
    etherealAccount = await nodemailer.createTestAccount();
  }
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
      user: etherealAccount.user,
      pass: etherealAccount.pass,
    },
  });
}

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({ message: 'If an account with that email exists, a password reset link has been sent.' });
    }

    const crypto = require('crypto');
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

    // Send email via Ethereal
    const transporter = await getEtherealTransport();
    const mailOptions = {
      from: 'Clinic App <no-reply@clinic-app.test>',
      to: user.email,
      subject: 'Reset your Clinic App password',
      html: `<p>Hello ${user.firstName},</p>
        <p>You requested a password reset for your Clinic App account.</p>
        <p><a href="${resetUrl}" style="color: #2563eb;">Click here to reset your password</a></p>
        <p>If you did not request this, you can ignore this email.</p>
        <p>This link will expire in 1 hour.</p>`
    };
    const info = await transporter.sendMail(mailOptions);

    // Print Ethereal preview URL to console
    console.log('\n=== PASSWORD RESET EMAIL SENT ===');
    console.log(`User: ${user.email}`);
    console.log(`Preview: ${nodemailer.getTestMessageUrl(info)}`);
    console.log('===============================\n');

    res.json({ message: 'If an account with that email exists, a password reset link has been sent.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Validate reset token (public) ────────────────────────────────────────────
router.get('/reset-password/:token', async (req, res) => {
  try {
    const user = await User.findOne({
      resetToken: req.params.token,
      resetTokenExpiry: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    res.json({ valid: true, email: user.email });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Reset password with token (public) ───────────────────────────────────────
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({
      resetToken: req.params.token,
      resetTokenExpiry: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    user.password = newPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
