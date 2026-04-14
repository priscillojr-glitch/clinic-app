const mongoose = require('mongoose');
const crypto = require('crypto');

const invitationSchema = new mongoose.Schema(
  {
    clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
    email: { type: String, required: true, lowercase: true },
    role: {
      type: String,
      enum: ['doctor', 'nurse', 'receptionist', 'admin'],
      required: true,
    },
    token: { type: String, unique: true, required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'expired', 'cancelled'],
      default: 'pending',
    },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

invitationSchema.pre('save', function (next) {
  if (!this.token) {
    this.token = crypto.randomBytes(32).toString('hex');
  }
  next();
});

invitationSchema.index({ token: 1 });
invitationSchema.index({ clinicId: 1, email: 1 });

module.exports = mongoose.model('Invitation', invitationSchema);
