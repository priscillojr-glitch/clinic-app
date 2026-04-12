const mongoose = require('mongoose');
const Billing = require('./shared/models/Billing');

const P1 = new mongoose.Types.ObjectId('bbb000000000000000000001');
const P2 = new mongoose.Types.ObjectId('bbb000000000000000000002');
const P3 = new mongoose.Types.ObjectId('bbb000000000000000000003');
const P4 = new mongoose.Types.ObjectId('bbb000000000000000000004');
const P5 = new mongoose.Types.ObjectId('bbb000000000000000000005');

const invoices = [
  {
    invoiceNumber: 'INV-2026-0001',
    patientId: P1,
    services: [
      { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
      { serviceDescription: 'Blood Pressure Monitoring', quantity: 1, unitPrice: 200, totalPrice: 200 }
    ],
    subtotal: 1000,
    taxRate: 0,
    tax: 0,
    discount: 0,
    totalAmount: 1000,
    amountPaid: 1000,
    status: 'paid',
    paymentMethod: 'cash',
    paymentDate: new Date('2026-03-29'),
    dueDate: new Date('2026-04-12'),
    notes: 'Hypertension follow-up visit'
  },
  {
    invoiceNumber: 'INV-2026-0002',
    patientId: P2,
    services: [
      { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
      { serviceDescription: 'HbA1c Test', quantity: 1, unitPrice: 1500, totalPrice: 1500 },
      { serviceDescription: 'Fasting Blood Sugar', quantity: 1, unitPrice: 350, totalPrice: 350 }
    ],
    subtotal: 2650,
    taxRate: 0,
    tax: 0,
    discount: 150,
    totalAmount: 2500,
    amountPaid: 0,
    status: 'pending',
    dueDate: new Date('2026-04-26'),
    notes: 'Diabetes check-up with lab tests'
  },
  {
    invoiceNumber: 'INV-2026-0003',
    patientId: P3,
    services: [
      { serviceDescription: 'Consultation - Pediatrics', quantity: 1, unitPrice: 900, totalPrice: 900 },
      { serviceDescription: 'Nebulization', quantity: 1, unitPrice: 500, totalPrice: 500 },
      { serviceDescription: 'Pulmonary Function Test', quantity: 1, unitPrice: 2000, totalPrice: 2000 }
    ],
    subtotal: 3400,
    taxRate: 0,
    tax: 0,
    discount: 0,
    totalAmount: 3400,
    amountPaid: 1700,
    status: 'partially-paid',
    paymentMethod: 'credit-card',
    paymentDate: new Date('2026-04-05'),
    dueDate: new Date('2026-04-19'),
    notes: 'Asthma management - partial payment by insurance'
  },
  {
    invoiceNumber: 'INV-2026-0004',
    patientId: P5,
    services: [
      { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
      { serviceDescription: 'Complete Blood Count (CBC)', quantity: 1, unitPrice: 450, totalPrice: 450 },
      { serviceDescription: 'Iron Studies Panel', quantity: 1, unitPrice: 1200, totalPrice: 1200 }
    ],
    subtotal: 2450,
    taxRate: 0,
    tax: 0,
    discount: 0,
    totalAmount: 2450,
    amountPaid: 2450,
    status: 'paid',
    paymentMethod: 'bank-transfer',
    paymentDate: new Date('2026-04-09'),
    dueDate: new Date('2026-04-23'),
    notes: 'Anemia blood work review'
  },
  {
    invoiceNumber: 'INV-2026-0005',
    patientId: P3,
    services: [
      { serviceDescription: 'Consultation - Pediatrics', quantity: 1, unitPrice: 900, totalPrice: 900 },
      { serviceDescription: 'Migraine Assessment', quantity: 1, unitPrice: 600, totalPrice: 600 }
    ],
    subtotal: 1500,
    taxRate: 0,
    tax: 0,
    discount: 0,
    totalAmount: 1500,
    amountPaid: 0,
    status: 'overdue',
    dueDate: new Date('2026-04-05'),
    notes: 'Migraine episode consultation - overdue'
  },
  {
    invoiceNumber: 'INV-2026-0006',
    patientId: P4,
    services: [
      { serviceDescription: 'Annual Physical Examination', quantity: 1, unitPrice: 2500, totalPrice: 2500 },
      { serviceDescription: 'Chest X-Ray', quantity: 1, unitPrice: 1200, totalPrice: 1200 },
      { serviceDescription: 'Urinalysis', quantity: 1, unitPrice: 300, totalPrice: 300 },
      { serviceDescription: 'Complete Blood Count (CBC)', quantity: 1, unitPrice: 450, totalPrice: 450 }
    ],
    subtotal: 4450,
    taxRate: 0,
    tax: 0,
    discount: 450,
    totalAmount: 4000,
    amountPaid: 0,
    status: 'pending',
    dueDate: new Date('2026-04-26'),
    notes: 'Scheduled annual physical - new patient package'
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-billing');

  for (const inv of invoices) {
    const exists = await Billing.findOne({ invoiceNumber: inv.invoiceNumber });
    if (exists) { console.log('Already exists: ' + inv.invoiceNumber); continue; }
    await Billing.create(inv);
    console.log('Created: ' + inv.invoiceNumber + ' (' + inv.status + ') - PHP ' + inv.totalAmount);
  }

  console.log('Billing seeding complete');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
