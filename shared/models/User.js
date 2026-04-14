const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: false,
      lowercase: true,
    },
    loginId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['doctor', 'nurse', 'receptionist', 'admin', 'patient', 'super-admin'],
      required: true,
    },
    clinics: [
      {
        clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic' },
        role: {
          type: String,
          enum: ['doctor', 'nurse', 'receptionist', 'admin', 'patient'],
        },
        isActive: { type: Boolean, default: true },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    address: String,
    city: String,
    state: String,
    zipCode: String,
    profilePicture: String,
    specialization: String,
    licenseNumber: String,
    isActive: {
      type: Boolean,
      default: true,
    },
    resetToken: String,
    resetTokenExpiry: Date,
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
