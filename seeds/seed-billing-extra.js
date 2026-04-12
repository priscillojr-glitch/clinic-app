const mongoose = require('mongoose');
const Billing = require('./shared/models/Billing');

const patients = [
  new mongoose.Types.ObjectId('bbb000000000000000000001'),
  new mongoose.Types.ObjectId('bbb000000000000000000002'),
  new mongoose.Types.ObjectId('bbb000000000000000000003'),
  new mongoose.Types.ObjectId('bbb000000000000000000004'),
  new mongoose.Types.ObjectId('bbb000000000000000000005'),
];
const statuses = ['paid','pending','partially-paid','overdue','cancelled'];
const methods = ['cash','credit-card','debit-card','bank-transfer','cheque'];
const services = [
  { serviceDescription: 'Consultation Fee', quantity: 1, unitPrice: 500, totalPrice: 500 },
  { serviceDescription: 'Laboratory Test', quantity: 1, unitPrice: 1200, totalPrice: 1200 },
  { serviceDescription: 'X-Ray', quantity: 1, unitPrice: 800, totalPrice: 800 },
  { serviceDescription: 'ECG', quantity: 1, unitPrice: 600, totalPrice: 600 },
  { serviceDescription: 'Ultrasound', quantity: 1, unitPrice: 1500, totalPrice: 1500 },
  { serviceDescription: 'Blood Chemistry', quantity: 1, unitPrice: 900, totalPrice: 900 },
  { serviceDescription: 'Urinalysis', quantity: 1, unitPrice: 300, totalPrice: 300 },
  { serviceDescription: 'Complete Blood Count', quantity: 1, unitPrice: 450, totalPrice: 450 },
];

const invoices = [];
for (let i = 0; i < 25; i++) {
  const svc = services[i % services.length];
  const qty = 1 + (i % 3);
  const total = svc.unitPrice * qty;
  const status = statuses[i % statuses.length];
  const paid = status === 'paid' ? total : status === 'partially-paid' ? Math.floor(total / 2) : 0;
  const dueDate = new Date('2026-04-12');
  dueDate.setDate(dueDate.getDate() - 30 + i * 3);
  const issueDate = new Date(dueDate);
  issueDate.setDate(issueDate.getDate() - 14);

  invoices.push({
    invoiceNumber: `INV-2026-${String(100 + i).padStart(3, '0')}`,
    patientId: patients[i % patients.length],
    services: [{ ...svc, quantity: qty, totalPrice: svc.unitPrice * qty }],
    totalAmount: total,
    amountPaid: paid,
    paymentMethod: paid > 0 ? methods[i % methods.length] : undefined,
    status,
    issueDate,
    dueDate,
    notes: i % 4 === 0 ? 'Insurance claim in progress' : '',
  });
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-billing');
  for (const inv of invoices) {
    const exists = await Billing.findOne({ invoiceNumber: inv.invoiceNumber });
    if (exists) { console.log('Already exists: ' + inv.invoiceNumber); continue; }
    await Billing.create(inv);
    console.log('Created: ' + inv.invoiceNumber + ' (' + inv.status + ')');
  }
  console.log('Extra billing seeding complete (' + invoices.length + ' invoices)');
  process.exit(0);
}
seed().catch(e => { console.error(e); process.exit(1); });
