const express = require('express');
const Notification = require('../../shared/models/Notification');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all notifications (admin) or user's notifications
router.get('/', auth, async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { recipientId: req.user.id };
    const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(50);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get unread count
router.get('/unread-count', auth, async (req, res) => {
  try {
    const count = await Notification.countDocuments({ recipientId: req.user.id, status: { $nin: ['read'] } });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create notification (internal - called by other services or BFF)
router.post('/', auth, authorize('admin', 'doctor', 'receptionist', 'nurse'), async (req, res) => {
  try {
    const notification = new Notification(req.body);
    await notification.save();
    console.log(`[NOTIFICATION] ${notification.channel?.toUpperCase() || 'IN-APP'}: To=${notification.recipientEmail || notification.recipientId} | ${notification.title}: ${notification.message}`);
    res.status(201).json({ message: 'Notification created', notification });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { status: 'read', readAt: new Date() },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark all as read
router.put('/read-all', auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientId: req.user.id, status: { $nin: ['read'] } },
      { status: 'read', readAt: new Date() }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
