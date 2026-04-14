const express = require('express');
const LabResult = require('../../shared/models/LabResult');
const { auth, authorize, tenant } = require('../middleware/auth');

const router = express.Router();

// Get all lab results
router.get('/', auth, tenant, authorize('admin', 'doctor', 'nurse'), async (req, res) => {
  try {
    const results = await LabResult.find(req.clinicFilter()).sort({ testDate: -1 });
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get lab results by patient
router.get('/patient/:patientId', auth, tenant, async (req, res) => {
  try {
    const results = await LabResult.find(req.clinicFilter({ patientId: req.params.patientId })).sort({ testDate: -1 });
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single lab result
router.get('/:id', auth, tenant, async (req, res) => {
  try {
    const result = await LabResult.findOne(req.clinicFilter({ _id: req.params.id }));
    if (!result) return res.status(404).json({ message: 'Lab result not found' });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create lab result
router.post('/', auth, tenant, authorize('doctor', 'admin', 'nurse'), async (req, res) => {
  try {
    const result = new LabResult({
      labResultId: `LAB-${Date.now()}`,
      ...req.body,
    });
    await result.save();
    res.status(201).json({ message: 'Lab result created successfully', result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update lab result
router.put('/:id', auth, tenant, authorize('doctor', 'admin', 'nurse'), async (req, res) => {
  try {
    const result = await LabResult.findOneAndUpdate(
      req.clinicFilter({ _id: req.params.id }),
      req.body,
      { new: true }
    );
    if (!result) return res.status(404).json({ message: 'Lab result not found' });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete lab result
router.delete('/:id', auth, tenant, authorize('admin'), async (req, res) => {
  try {
    const result = await LabResult.findOneAndDelete(req.clinicFilter({ _id: req.params.id }));
    if (!result) return res.status(404).json({ message: 'Lab result not found' });
    res.json({ message: 'Lab result deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
