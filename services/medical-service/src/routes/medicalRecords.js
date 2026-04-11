const express = require('express');
const MedicalRecord = require('../../shared/models/MedicalRecord');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all medical records
router.get('/', auth, authorize('admin', 'doctor', 'nurse'), async (req, res) => {
  try {
    const records = await MedicalRecord.find().sort({ visitDate: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get records by patient
router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patientId: req.params.patientId }).sort({ visitDate: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single record
router.get('/:id', auth, async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create medical record
router.post('/', auth, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const record = new MedicalRecord({
      recordId: `MR-${Date.now()}`,
      ...req.body,
    });
    await record.save();
    res.status(201).json({ message: 'Medical record created successfully', record });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update medical record
router.put('/:id', auth, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const record = await MedicalRecord.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete medical record
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const record = await MedicalRecord.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Medical record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
