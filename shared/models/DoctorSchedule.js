const mongoose = require('mongoose');

const doctorScheduleSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', index: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  slotDuration: { type: Number, default: 30 },
  isAvailable: { type: Boolean, default: true },
  breakStart: String,
  breakEnd: String,
  maxPatients: { type: Number, default: 20 },
  specificDate: Date,
  isBlocked: { type: Boolean, default: false },
  blockReason: String
}, { timestamps: true });

module.exports = mongoose.model('DoctorSchedule', doctorScheduleSchema);
