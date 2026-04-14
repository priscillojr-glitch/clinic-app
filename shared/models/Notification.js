const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', index: true },
  type: {
    type: String,
    enum: ['appointment_reminder', 'appointment_confirmation', 'appointment_cancellation',
           'billing_due', 'billing_paid', 'lab_result_ready', 'prescription_ready',
           'general', 'system'],
    required: true
  },
  recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipientEmail: String,
  recipientPhone: String,
  title: { type: String, required: true },
  message: { type: String, required: true },
  channel: {
    type: String,
    enum: ['email', 'sms', 'in-app'],
    default: 'in-app'
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'delivered', 'failed', 'read'],
    default: 'pending'
  },
  relatedResource: String,
  relatedResourceId: String,
  sentAt: Date,
  readAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
