const express = require('express');
const Patient = require('../../shared/models/Patient');
const User = require('../../shared/models/User');
const { auth, authorize, tenant } = require('../middleware/auth');

const router = express.Router();

// Get all patients
router.get('/', auth, tenant, authorize('admin', 'doctor', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const filter = req.query.includeInactive === 'true' ? {} : { isActive: { $ne: false } };
    const patients = await Patient.find(req.clinicFilter(filter));
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current patient's own record (patient self-service)
router.get('/me', auth, tenant, async (req, res) => {
  try {
    const patient = await Patient.findOne(
      req.clinicFilter({ $or: [{ userId: req.user.id }, { email: req.user.email }] })
    );
    if (!patient) return res.status(404).json({ message: 'Patient record not found' });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get patient by ID
router.get('/:id', auth, tenant, async (req, res) => {
  try {
    const patient = await Patient.findOne(req.clinicFilter({ _id: req.params.id }));
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create patient
router.post('/', auth, tenant, authorize('admin', 'receptionist'), async (req, res) => {
  try {
    const patient = new Patient({
      patientId: `P-${Date.now()}`,
      ...req.body,
    });

    await patient.save();
    res.status(201).json({
      message: 'Patient created successfully',
      patient,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update patient
router.put('/:id', auth, tenant, authorize('admin', 'receptionist', 'patient'), async (req, res) => {
  try {
    const patient = await Patient.findOneAndUpdate(
      req.clinicFilter({ _id: req.params.id }),
      req.body,
      { new: true }
    );
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    // Sync user isActive when patient record is reactivated
    if (req.body.isActive === true) {
      if (patient.userId) await User.findByIdAndUpdate(patient.userId, { isActive: true });
      else if (patient.email) await User.findOneAndUpdate({ email: patient.email }, { isActive: true });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete patient
router.delete('/:id', auth, tenant, authorize('admin'), async (req, res) => {
  try {
    const patient = await Patient.findOneAndUpdate(
      req.clinicFilter({ _id: req.params.id }),
      { isActive: false },
      { new: true }
    );
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    // Also deactivate the linked user account so they cannot log in
    if (patient.userId) await User.findByIdAndUpdate(patient.userId, { isActive: false });
    else if (patient.email) await User.findOneAndUpdate({ email: patient.email }, { isActive: false });
    res.json({ message: 'Patient deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
