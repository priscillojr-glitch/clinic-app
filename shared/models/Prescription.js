const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', index: true },
  prescriptionId: { type: String, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  medicalRecordId: { type: mongoose.Schema.Types.ObjectId, ref: 'MedicalRecord' },
  medications: [{
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    duration: { type: String, required: true },
    route: { type: String, default: 'oral' },
    instructions: String
  }],
  notes: String,
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled', 'expired'],
    default: 'active'
  },
  prescribedDate: { type: Date, default: Date.now },
  expiryDate: Date
}, { timestamps: true });

prescriptionSchema.pre('save', function(next) {
  if (!this.prescriptionId) {
    this.prescriptionId = 'RX-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('Prescription', prescriptionSchema);
