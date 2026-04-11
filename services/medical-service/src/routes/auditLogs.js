const express = require('express');
const AuditLog = require('../../shared/models/AuditLog');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get audit logs (admin only)
router.get('/', auth, authorize('admin'), async (req, res) => {
  try {
    const { resource, userId, startDate, endDate, limit = 100 } = req.query;
    const query = {};

    if (resource) query.resource = resource;
    if (userId) query.userId = userId;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.timestamp.$lte = end;
      }
    }

    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create audit log entry
router.post('/', async (req, res) => {
  try {
    const log = new AuditLog(req.body);
    await log.save();
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
