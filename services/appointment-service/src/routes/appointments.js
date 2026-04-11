const express = require('express');
const Appointment = require('../../shared/models/Appointment');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all appointments
router.get('/', auth, async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ appointmentDate: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get appointments for a patient
router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.params.patientId });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get appointments for a doctor
router.get('/doctor/:doctorId', auth, authorize('doctor', 'admin'), async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctorId: req.params.doctorId }).sort({ appointmentDate: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create appointment
router.post('/', auth, authorize('receptionist', 'patient', 'admin'), async (req, res) => {
  try {
    const appointment = new Appointment({
      appointmentId: `APT-${Date.now()}`,
      ...req.body,
    });

    await appointment.save();
    res.status(201).json({
      message: 'Appointment created successfully',
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update appointment
router.put('/:id', auth, authorize('doctor', 'receptionist', 'admin'), async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Status workflow transition
router.put('/:id/status', auth, authorize('doctor', 'receptionist', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const validTransitions = {
      'scheduled': ['checked-in', 'cancelled', 'no-show'],
      'checked-in': ['in-progress', 'cancelled'],
      'in-progress': ['completed', 'cancelled'],
      'completed': ['follow-up'],
      'cancelled': ['scheduled'],
      'no-show': ['scheduled'],
      'follow-up': ['scheduled']
    };

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    const allowed = validTransitions[appointment.status] || [];
    if (!allowed.includes(status)) {
      return res.status(400).json({ 
        message: `Cannot transition from '${appointment.status}' to '${status}'. Allowed: ${allowed.join(', ')}` 
      });
    }

    appointment.status = status;
    if (status === 'completed') {
      appointment.completedAt = new Date();
    }
    if (status === 'checked-in') {
      appointment.checkedInAt = new Date();
    }
    await appointment.save();
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete appointment
router.delete('/:id', auth, authorize('receptionist', 'admin'), async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
