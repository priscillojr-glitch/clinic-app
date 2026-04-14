const mongoose = require('mongoose');

const clinicSchema = new mongoose.Schema(
  {
    clinicId: { type: String, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    address: String,
    city: String,
    state: String,
    zipCode: String,
    logo: String,
    specializations: [String],
    isActive: { type: Boolean, default: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

clinicSchema.pre('save', function (next) {
  if (!this.clinicId) {
    this.clinicId = 'CLN-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('Clinic', clinicSchema);
