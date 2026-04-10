const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    patientId: {
      type: String,
      unique: true,
      required: true,
    },
    medicalHistory: [
      {
        condition: String,
        diagnosisDate: Date,
        status: String,
      },
    ],
    allergies: [String],
    medications: [
      {
        medicationName: String,
        dosage: String,
        frequency: String,
        startDate: Date,
        endDate: Date,
      },
    ],
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
    },
    insuranceProvider: String,
    insurancePolicyNumber: String,
    bloodType: String,
    height: Number,
    weight: Number,
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
