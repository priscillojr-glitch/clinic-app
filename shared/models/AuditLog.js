const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', index: true },
  action: { type: String, required: true },
  resource: { type: String, required: true },
  resourceId: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userEmail: String,
  userRole: String,
  details: String,
  ipAddress: String,
  method: String,
  path: String,
  statusCode: Number,
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);
