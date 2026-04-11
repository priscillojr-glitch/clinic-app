const express = require('express');
const Prescription = require('../../shared/models/Prescription');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all prescriptions
router.get('/', auth, authorize('admin', 'doctor', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const prescriptions = await Prescription.find().sort({ prescribedDate: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get prescriptions by patient
router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patientId: req.params.patientId }).sort({ prescribedDate: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single prescription
router.get('/:id', auth, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) return res.status(404).json({ message: 'Prescription not found' });
    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create prescription
router.post('/', auth, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const prescription = new Prescription({
      prescriptionId: `RX-${Date.now()}`,
      ...req.body,
    });
    await prescription.save();
    res.status(201).json({ message: 'Prescription created successfully', prescription });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update prescription
router.put('/:id', auth, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const prescription = await Prescription.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!prescription) return res.status(404).json({ message: 'Prescription not found' });
    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete prescription
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const prescription = await Prescription.findByIdAndDelete(req.params.id);
    if (!prescription) return res.status(404).json({ message: 'Prescription not found' });
    res.json({ message: 'Prescription deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
