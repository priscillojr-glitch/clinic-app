const express = require('express');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all patients
router.get('/', auth, authorize('admin', 'doctor', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const patients = await Patient.find().populate('userId', 'firstName lastName email phone');
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get patient by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('userId', '-password');
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create patient
router.post('/', auth, authorize('admin', 'receptionist'), async (req, res) => {
  try {
    const { firstName, lastName, email, loginId, password, phone, ...patientData } = req.body;

    // Create user
    const user = new User({
      firstName,
      lastName,
      email,
      loginId,
      password,
      phone,
      role: 'patient',
    });

    const savedUser = await user.save();

    // Create patient record
    const patient = new Patient({
      userId: savedUser._id,
      patientId: `P-${Date.now()}`,
      ...patientData,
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
router.put('/:id', auth, authorize('admin', 'receptionist', 'patient'), async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete patient
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
