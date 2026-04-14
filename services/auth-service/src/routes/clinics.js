require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Clinic = require('../../shared/models/Clinic');
const User = require('../../shared/models/User');
const Invitation = require('../../shared/models/Invitation');
const { auth } = require('../middleware/auth');

const router = express.Router();

// ── Helpers ─────────────────────────────────────────────────────────────────

const isSuperAdmin   = (req) => req.user?.role === 'super-admin';
const isClinicAdmin  = (req, clinicId) =>
  req.user?.role === 'admin' && req.user?.clinicId?.toString() === clinicId?.toString();

// ── Register new clinic (public — SaaS onboarding) ──────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { clinic, admin } = req.body;

    if (!clinic?.name || !clinic?.email || !clinic?.phone) {
      return res.status(400).json({ message: 'Clinic name, email, and phone are required' });
    }
    if (!admin?.firstName || !admin?.lastName || !admin?.email || !admin?.password || !admin?.phone) {
      return res.status(400).json({ message: 'Admin firstName, lastName, email, password, and phone are required' });
    }
    if (admin.password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check clinic email not taken
    const existingClinic = await Clinic.findOne({ email: clinic.email.toLowerCase() });
    if (existingClinic) {
      return res.status(400).json({ message: 'A clinic with this email already exists' });
    }

    // Create or reuse the admin user
    let user = await User.findOne({ email: admin.email.toLowerCase() });
    let isNewUser = false;

    if (!user) {
      user = new User({
        firstName: admin.firstName,
        lastName: admin.lastName,
        email: admin.email,
        password: admin.password,
        phone: admin.phone,
        role: 'admin',
        clinics: [],
      });
      isNewUser = true;
    }

    // Create the clinic
    const newClinic = new Clinic({
      name: clinic.name,
      email: clinic.email,
      phone: clinic.phone,
      address: clinic.address,
      city: clinic.city,
      state: clinic.state,
      zipCode: clinic.zipCode,
      specializations: clinic.specializations || [],
    });
    await newClinic.save();

    // Set clinic owner
    newClinic.ownerId = user._id;
    await newClinic.save();

    // Add clinic membership to user
    user.clinics = user.clinics || [];
    user.clinics.push({ clinicId: newClinic._id, role: 'admin', isActive: true, joinedAt: new Date() });
    if (isNewUser) {
      await user.save();
    } else {
      await User.findByIdAndUpdate(user._id, { clinics: user.clinics });
    }

    // Issue JWT scoped to the new clinic
    const token = jwt.sign(
      { id: user._id, email: user.email, role: 'admin', clinicId: newClinic._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Clinic registered successfully',
      token,
      clinic: {
        id: newClinic._id,
        clinicId: newClinic.clinicId,
        name: newClinic.name,
        email: newClinic.email,
      },
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: 'admin',
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Public: get clinic name only (for registration page) ─────────────────────
router.get('/public/:id', async (req, res) => {
  try {
    const clinic = await Clinic.findById(req.params.id).select('name city isActive');
    if (!clinic || !clinic.isActive) {
      return res.status(404).json({ message: 'Clinic not found or inactive' });
    }
    res.json({ name: clinic.name, city: clinic.city });
  } catch (error) {
    res.status(404).json({ message: 'Clinic not found' });
  }
});

// ── Super-Admin: list all clinics ────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req)) {
      return res.status(403).json({ message: 'Super-admin access required' });
    }
    const clinics = await Clinic.find().sort({ createdAt: -1 });
    res.json(clinics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Super-Admin: dashboard stats ─────────────────────────────────────────────
router.get('/stats', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req)) {
      return res.status(403).json({ message: 'Super-admin access required' });
    }

    const [clinics, allUsers, pendingInvitations] = await Promise.all([
      Clinic.find().lean(),
      User.find().select('role clinics isActive createdAt firstName lastName email').lean(),
      Invitation.countDocuments({ status: 'pending', expiresAt: { $gt: new Date() } }),
    ]);

    const activeClinics = clinics.filter((c) => c.isActive);
    const inactiveClinics = clinics.filter((c) => !c.isActive);
    const staffUsers = allUsers.filter((u) => u.role !== 'patient' && u.role !== 'super-admin');
    const patientUsers = allUsers.filter((u) => u.role === 'patient');

    // Patients per clinic
    const patientsPerClinic = clinics.map((clinic) => {
      const count = patientUsers.filter((u) =>
        (u.clinics || []).some((m) => m.clinicId?.toString() === clinic._id.toString() && m.isActive !== false)
      ).length;
      return { clinicId: clinic._id, name: clinic.name, city: clinic.city, patientCount: count };
    });

    // Clinic health table: staff count + patient count per clinic
    const clinicHealth = clinics.map((clinic) => {
      const cid = clinic._id.toString();
      const staff = staffUsers.filter((u) =>
        (u.clinics || []).some((m) => m.clinicId?.toString() === cid && m.isActive !== false)
      ).length;
      const patients = patientUsers.filter((u) =>
        (u.clinics || []).some((m) => m.clinicId?.toString() === cid && m.isActive !== false)
      ).length;
      return {
        _id: clinic._id,
        clinicId: clinic.clinicId,
        name: clinic.name,
        city: clinic.city,
        isActive: clinic.isActive,
        staffCount: staff,
        patientCount: patients,
        createdAt: clinic.createdAt,
      };
    });

    // Recent clinics (last 7 days)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentClinics = clinics
      .filter((c) => new Date(c.createdAt) >= weekAgo)
      .map((c) => ({ _id: c._id, name: c.name, city: c.city, createdAt: c.createdAt }));

    // Recent staff (last 7 days) — include clinic names
    const clinicMap = Object.fromEntries(clinics.map((c) => [c._id.toString(), c.name]));
    const recentStaff = staffUsers
      .filter((u) => new Date(u.createdAt) >= weekAgo)
      .map((u) => {
        const clinicNames = (u.clinics || [])
          .filter((m) => m.isActive !== false && m.clinicId)
          .map((m) => clinicMap[m.clinicId.toString()] || 'Unknown');
        return { _id: u._id, firstName: u.firstName, lastName: u.lastName, email: u.email, role: u.role, clinicNames, createdAt: u.createdAt };
      });

    res.json({
      totalClinics: clinics.length,
      activeClinics: activeClinics.length,
      inactiveClinics: inactiveClinics.length,
      totalStaff: staffUsers.length,
      totalPatients: patientUsers.length,
      pendingInvitations,
      patientsPerClinic,
      clinicHealth,
      recentClinics,
      recentStaff,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Super-Admin: list all staff (non-patient users) ──────────────────────────
router.get('/staff', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req)) {
      return res.status(403).json({ message: 'Super-admin access required' });
    }
    const staff = await User.find({
      role: { $nin: ['patient', 'super-admin'] },
    }).select('-password').populate('clinics.clinicId', 'name clinicId').sort({ createdAt: -1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Get my clinics (for multi-clinic selector) ───────────────────────────────
router.get('/my-clinics', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('clinics.clinicId');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const memberships = (user.clinics || [])
      .filter((m) => m.isActive !== false && m.clinicId)
      .map((m) => ({
        clinicId: m.clinicId._id,
        clinicDbId: m.clinicId.clinicId,
        name: m.clinicId.name,
        email: m.clinicId.email,
        city: m.clinicId.city,
        isActive: m.clinicId.isActive,
        role: m.role,
        joinedAt: m.joinedAt,
      }));

    res.json(memberships);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Select clinic: issue JWT scoped to the chosen clinic ────────────────────
router.post('/select-clinic', auth, async (req, res) => {
  try {
    const { clinicId } = req.body;
    if (!clinicId) return res.status(400).json({ message: 'clinicId is required' });

    const user = await User.findById(req.user.id).populate('clinics.clinicId');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const membership = (user.clinics || []).find(
      (m) => m.clinicId?._id?.toString() === clinicId && m.isActive !== false
    );

    if (!membership) {
      return res.status(403).json({ message: 'You are not a member of this clinic' });
    }

    const clinic = membership.clinicId;
    if (!clinic.isActive) {
      return res.status(403).json({ message: 'This clinic has been deactivated' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: membership.role, clinicId: clinic._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Clinic selected',
      token,
      clinicId: clinic._id,
      clinicName: clinic.name,
      role: membership.role,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Get single clinic ────────────────────────────────────────────────────────
router.get('/:id', auth, async (req, res) => {
  try {
    const clinic = await Clinic.findById(req.params.id);
    if (!clinic) return res.status(404).json({ message: 'Clinic not found' });

    if (!isSuperAdmin(req) && !isClinicAdmin(req, req.params.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(clinic);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Update clinic ────────────────────────────────────────────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req) && !isClinicAdmin(req, req.params.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, phone, address, city, state, zipCode, logo, specializations, isActive } = req.body;
    const clinic = await Clinic.findById(req.params.id);
    if (!clinic) return res.status(404).json({ message: 'Clinic not found' });

    if (name !== undefined) clinic.name = name;
    if (phone !== undefined) clinic.phone = phone;
    if (address !== undefined) clinic.address = address;
    if (city !== undefined) clinic.city = city;
    if (state !== undefined) clinic.state = state;
    if (zipCode !== undefined) clinic.zipCode = zipCode;
    if (logo !== undefined) clinic.logo = logo;
    if (specializations !== undefined) clinic.specializations = specializations;
    if (isActive !== undefined && isSuperAdmin(req)) clinic.isActive = isActive;

    await clinic.save();
    res.json({ message: 'Clinic updated successfully', clinic });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Deactivate clinic (super-admin only) ─────────────────────────────────────
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req)) {
      return res.status(403).json({ message: 'Super-admin access required' });
    }
    const clinic = await Clinic.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!clinic) return res.status(404).json({ message: 'Clinic not found' });
    res.json({ message: 'Clinic deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Invite user to clinic (creates invitation token) ─────────────────────────
router.post('/:id/invite', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req) && !isClinicAdmin(req, req.params.id)) {
      return res.status(403).json({ message: 'Clinic admin access required' });
    }

    const { email, role } = req.body;
    const validRoles = ['doctor', 'nurse', 'receptionist', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const clinic = await Clinic.findById(req.params.id);
    if (!clinic || !clinic.isActive) {
      return res.status(404).json({ message: 'Clinic not found or inactive' });
    }

    // Check if user already a member
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      const alreadyMember = (existingUser.clinics || []).some(
        (m) => m.clinicId?.toString() === req.params.id && m.isActive !== false
      );
      if (alreadyMember) {
        return res.status(400).json({ message: 'This person is already a member of your clinic' });
      }
    }

    // Cancel any existing pending invitation for the same email + clinic
    await Invitation.updateMany(
      { clinicId: clinic._id, email: email.toLowerCase(), status: 'pending' },
      { status: 'cancelled' }
    );

    // Create new invitation
    const token = crypto.randomBytes(32).toString('hex');
    const invitation = new Invitation({
      clinicId: clinic._id,
      email: email.toLowerCase(),
      role,
      token,
      invitedBy: req.user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });
    await invitation.save();

    res.json({
      message: `Invitation sent to ${email}`,
      invitation: {
        id: invitation._id,
        token: invitation.token,
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── List pending invitations for a clinic ────────────────────────────────────
router.get('/:id/invitations', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req) && !isClinicAdmin(req, req.params.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const invitations = await Invitation.find({
      clinicId: req.params.id,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });
    res.json(invitations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Cancel an invitation ─────────────────────────────────────────────────────
router.delete('/:id/invitations/:invitationId', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req) && !isClinicAdmin(req, req.params.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const invitation = await Invitation.findOneAndUpdate(
      { _id: req.params.invitationId, clinicId: req.params.id, status: 'pending' },
      { status: 'cancelled' },
      { new: true }
    );
    if (!invitation) return res.status(404).json({ message: 'Invitation not found' });
    res.json({ message: 'Invitation cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Validate invitation token (public) ───────────────────────────────────────
router.get('/invitations/:token', async (req, res) => {
  try {
    const invitation = await Invitation.findOne({
      token: req.params.token,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    }).populate('clinicId', 'name email city');

    if (!invitation) {
      return res.status(404).json({ message: 'Invitation is invalid, expired, or already used' });
    }

    res.json({
      email: invitation.email,
      role: invitation.role,
      clinic: {
        id: invitation.clinicId._id,
        name: invitation.clinicId.name,
        city: invitation.clinicId.city,
      },
      expiresAt: invitation.expiresAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Accept invitation (public — creates account + joins clinic) ──────────────
router.post('/invitations/:token/accept', async (req, res) => {
  try {
    const invitation = await Invitation.findOne({
      token: req.params.token,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    });

    if (!invitation) {
      return res.status(404).json({ message: 'Invitation is invalid, expired, or already used' });
    }

    const { firstName, lastName, password, phone } = req.body;
    if (!firstName || !lastName || !password || !phone) {
      return res.status(400).json({ message: 'firstName, lastName, password, and phone are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const clinic = await Clinic.findById(invitation.clinicId);
    if (!clinic || !clinic.isActive) {
      return res.status(404).json({ message: 'Clinic no longer active' });
    }

    // Check if user already exists
    let user = await User.findOne({ email: invitation.email });
    if (user) {
      // Existing user — just add clinic membership
      const alreadyMember = (user.clinics || []).some(
        (m) => m.clinicId?.toString() === clinic._id.toString() && m.isActive !== false
      );
      if (alreadyMember) {
        invitation.status = 'accepted';
        await invitation.save();
        return res.status(400).json({ message: 'You are already a member of this clinic' });
      }
      user.clinics = user.clinics || [];
      user.clinics.push({ clinicId: clinic._id, role: invitation.role, isActive: true, joinedAt: new Date() });
      await User.findByIdAndUpdate(user._id, { clinics: user.clinics });
    } else {
      // New user — create account
      user = new User({
        firstName,
        lastName,
        email: invitation.email,
        password,
        phone,
        role: invitation.role,
        clinics: [{ clinicId: clinic._id, role: invitation.role, isActive: true, joinedAt: new Date() }],
      });
      await user.save();
    }

    // Mark invitation as accepted
    invitation.status = 'accepted';
    await invitation.save();

    // Issue JWT scoped to the clinic
    const token = jwt.sign(
      { id: user._id, email: user.email, role: invitation.role, clinicId: clinic._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Invitation accepted successfully',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: invitation.role,
      },
      clinic: {
        id: clinic._id,
        name: clinic.name,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Remove user from clinic ──────────────────────────────────────────────────
router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req) && !isClinicAdmin(req, req.params.id)) {
      return res.status(403).json({ message: 'Clinic admin access required' });
    }

    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.clinics = (user.clinics || []).map((m) =>
      m.clinicId?.toString() === req.params.id ? { ...m.toObject(), isActive: false } : m
    );
    await User.findByIdAndUpdate(user._id, { clinics: user.clinics });

    res.json({ message: 'User removed from clinic' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── List clinic members (super-admin or clinic admin) ────────────────────────
router.get('/:id/members', auth, async (req, res) => {
  try {
    if (!isSuperAdmin(req) && !isClinicAdmin(req, req.params.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const users = await User.find({
      'clinics.clinicId': req.params.id,
      'clinics.isActive': { $ne: false },
      'clinics.role': { $ne: 'patient' },
    }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
