const express = require('express');
const Billing = require('../models/Billing');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all invoices
router.get('/', auth, authorize('admin', 'receptionist'), async (req, res) => {
  try {
    const invoices = await Billing.find()
      .populate('patientId', 'patientId userId')
      .populate('appointmentId', 'appointmentId');
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get invoices for a patient
router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const invoices = await Billing.find({ patientId: req.params.patientId }).sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create invoice
router.post('/', auth, authorize('admin', 'receptionist'), async (req, res) => {
  try {
    const { services, discount = 0, taxRate = 0 } = req.body;

    // Calculate totals
    const subtotal = services.reduce((sum, service) => sum + service.totalPrice, 0);
    const tax = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + tax - discount;

    const billing = new Billing({
      invoiceNumber: `INV-${Date.now()}`,
      subtotal,
      tax,
      totalAmount,
      ...req.body,
    });

    await billing.save();
    res.status(201).json({
      message: 'Invoice created successfully',
      billing,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update invoice
router.put('/:id', auth, authorize('admin', 'receptionist'), async (req, res) => {
  try {
    const billing = await Billing.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!billing) return res.status(404).json({ message: 'Invoice not found' });
    res.json(billing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Record payment
router.post('/:id/payment', auth, authorize('admin', 'receptionist'), async (req, res) => {
  try {
    const { amountPaid, paymentMethod } = req.body;
    const billing = await Billing.findById(req.params.id);

    if (!billing) return res.status(404).json({ message: 'Invoice not found' });

    billing.amountPaid = (billing.amountPaid || 0) + amountPaid;
    billing.paymentMethod = paymentMethod;
    billing.paymentDate = new Date();

    if (billing.amountPaid >= billing.totalAmount) {
      billing.status = 'paid';
    } else if (billing.amountPaid > 0) {
      billing.status = 'partially-paid';
    }

    await billing.save();
    res.json({
      message: 'Payment recorded successfully',
      billing,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
