const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: String,
      unique: true,
      required: true,
    },
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      index: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    appointmentDate: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      default: 30,
    },
    reason: String,
    notes: String,
    status: {
      type: String,
      enum: ['scheduled', 'checked-in', 'in-progress', 'completed', 'cancelled', 'no-show', 'follow-up'],
      default: 'scheduled',
    },
    checkedInAt: Date,
    completedAt: Date,
    symptoms: [String],
    diagnosis: String,
    treatment: String,
    prescription: {
      medications: [
        {
          medicationName: String,
          dosage: String,
          frequency: String,
          duration: String,
        },
      ],
    },
    followUpRequired: {
      type: Boolean,
      default: false,
    },
    followUpDate: Date,
    reminderSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
