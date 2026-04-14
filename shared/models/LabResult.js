const mongoose = require('mongoose');

const labResultSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', index: true },
  labResultId: { type: String, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  medicalRecordId: { type: mongoose.Schema.Types.ObjectId, ref: 'MedicalRecord' },
  testName: { type: String, required: true },
  testCategory: {
    type: String,
    enum: ['blood', 'urine', 'imaging', 'pathology', 'microbiology', 'other'],
    default: 'other'
  },
  testDate: { type: Date, default: Date.now },
  results: [{
    parameter: String,
    value: String,
    unit: String,
    referenceRange: String,
    flag: { type: String, enum: ['normal', 'high', 'low', 'critical'], default: 'normal' }
  }],
  summary: String,
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  notes: String
}, { timestamps: true });

labResultSchema.pre('save', function(next) {
  if (!this.labResultId) {
    this.labResultId = 'LAB-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('LabResult', labResultSchema);
