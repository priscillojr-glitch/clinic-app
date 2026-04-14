const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', index: true },
  recordId: { type: String, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  visitDate: { type: Date, required: true, default: Date.now },
  chiefComplaint: { type: String, required: true },
  symptoms: [String],
  vitalSigns: {
    bloodPressure: String,
    heartRate: Number,
    temperature: Number,
    respiratoryRate: Number,
    oxygenSaturation: Number,
    weight: Number,
    height: Number
  },
  diagnosis: [{
    condition: String,
    icdCode: String,
    notes: String
  }],
  treatment: { type: String },
  notes: { type: String },
  followUpRequired: { type: Boolean, default: false },
  followUpDate: { type: Date }
}, { timestamps: true });

medicalRecordSchema.pre('save', function(next) {
  if (!this.recordId) {
    this.recordId = 'MR-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
