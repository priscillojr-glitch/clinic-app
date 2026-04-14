const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      unique: true,
      required: true,
    },
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      index: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    services: [
      {
        serviceDescription: String,
        quantity: Number,
        unitPrice: Number,
        totalPrice: Number,
      },
    ],
    subtotal: Number,
    taxRate: {
      type: Number,
      default: 0,
    },
    tax: Number,
    discount: {
      type: Number,
      default: 0,
    },
    totalAmount: Number,
    amountPaid: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'partially-paid', 'overdue', 'cancelled'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'credit-card', 'debit-card', 'bank-transfer', 'cheque'],
    },
    paymentDate: Date,
    dueDate: Date,
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Billing', billingSchema);
