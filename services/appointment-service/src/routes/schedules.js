const express = require('express');
const DoctorSchedule = require('../../shared/models/DoctorSchedule');
const { auth, authorize, tenant } = require('../middleware/auth');

const router = express.Router();

// Get all schedules
router.get('/', auth, tenant, async (req, res) => {
  try {
    const schedules = await DoctorSchedule.find(req.clinicFilter({ isAvailable: true })).sort({ doctorId: 1, dayOfWeek: 1 });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get schedule for a specific doctor
router.get('/doctor/:doctorId', auth, tenant, async (req, res) => {
  try {
    const schedules = await DoctorSchedule.find(req.clinicFilter({ doctorId: req.params.doctorId })).sort({ dayOfWeek: 1 });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create or update schedule entry
router.post('/', auth, tenant, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const { doctorId, dayOfWeek, specificDate } = req.body;
    
    // Check if schedule already exists for this doctor/day
    const query = req.clinicFilter({ doctorId, dayOfWeek });
    if (specificDate) query.specificDate = specificDate;

    const existing = await DoctorSchedule.findOne(query);
    if (existing) {
      const updated = await DoctorSchedule.findByIdAndUpdate(existing._id, req.body, { new: true });
      return res.json({ message: 'Schedule updated', schedule: updated });
    }

    const schedule = new DoctorSchedule(req.body);
    await schedule.save();
    res.status(201).json({ message: 'Schedule created', schedule });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update schedule
router.put('/:id', auth, tenant, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const schedule = await DoctorSchedule.findOneAndUpdate(
      req.clinicFilter({ _id: req.params.id }),
      req.body,
      { new: true }
    );
    if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete schedule
router.delete('/:id', auth, tenant, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const schedule = await DoctorSchedule.findOneAndDelete(req.clinicFilter({ _id: req.params.id }));
    if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
