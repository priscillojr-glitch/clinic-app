const mongoose = require('mongoose');
const Prescription = require('./shared/models/Prescription');
const LabResult = require('./shared/models/LabResult');

const D1 = new mongoose.Types.ObjectId('aaa000000000000000000001');
const D2 = new mongoose.Types.ObjectId('aaa000000000000000000002');
const patients = [
  new mongoose.Types.ObjectId('bbb000000000000000000001'),
  new mongoose.Types.ObjectId('bbb000000000000000000002'),
  new mongoose.Types.ObjectId('bbb000000000000000000003'),
  new mongoose.Types.ObjectId('bbb000000000000000000004'),
  new mongoose.Types.ObjectId('bbb000000000000000000005'),
];
const doctors = [D1, D2];
const rxStatuses = ['active','completed','cancelled','expired'];
const medications = [
  { name: 'Amoxicillin', dosage: '500mg', frequency: '3x/day', duration: '7 days', route: 'oral', instructions: 'Take after meals' },
  { name: 'Losartan', dosage: '50mg', frequency: '1x/day', duration: '30 days', route: 'oral', instructions: 'Take in the morning' },
  { name: 'Metformin', dosage: '500mg', frequency: '2x/day', duration: '30 days', route: 'oral', instructions: 'Take with meals' },
  { name: 'Omeprazole', dosage: '20mg', frequency: '1x/day', duration: '14 days', route: 'oral', instructions: 'Take before breakfast' },
  { name: 'Cetirizine', dosage: '10mg', frequency: '1x/day', duration: '7 days', route: 'oral', instructions: 'Take at bedtime' },
  { name: 'Paracetamol', dosage: '500mg', frequency: 'Every 6 hours', duration: '5 days', route: 'oral', instructions: 'As needed for pain/fever' },
  { name: 'Ibuprofen', dosage: '400mg', frequency: '3x/day', duration: '5 days', route: 'oral', instructions: 'Take after meals' },
  { name: 'Salbutamol', dosage: '2mg', frequency: 'Every 8 hours', duration: '7 days', route: 'oral', instructions: 'For wheezing' },
];

const prescriptions = [];
for (let i = 0; i < 25; i++) {
  const d = new Date('2026-04-12');
  d.setDate(d.getDate() - 60 + i * 3);
  const expiry = new Date(d);
  expiry.setDate(expiry.getDate() + 30);
  prescriptions.push({
    prescriptionId: `RX-2026-${String(100 + i).padStart(3, '0')}`,
    patientId: patients[i % patients.length],
    doctorId: doctors[i % doctors.length],
    medications: [medications[i % medications.length]],
    notes: i % 3 === 0 ? 'Patient allergic to sulfa, avoid cross-reaction' : '',
    status: rxStatuses[i % rxStatuses.length],
    prescribedDate: d,
    expiryDate: expiry,
  });
}

const labStatuses = ['pending','completed','in-progress','cancelled'];
const tests = [
  { name: 'Complete Blood Count', category: 'blood', params: [{ parameter: 'WBC', value: '6.5', unit: '10^9/L', referenceRange: '4.5-11.0', flag: 'normal' }] },
  { name: 'Urinalysis', category: 'urine', params: [{ parameter: 'pH', value: '6.0', unit: '', referenceRange: '4.5-8.0', flag: 'normal' }] },
  { name: 'Blood Chemistry', category: 'blood', params: [{ parameter: 'Glucose', value: '105', unit: 'mg/dL', referenceRange: '70-100', flag: 'high' }] },
  { name: 'Lipid Profile', category: 'blood', params: [{ parameter: 'Total Cholesterol', value: '210', unit: 'mg/dL', referenceRange: '<200', flag: 'high' }] },
  { name: 'Thyroid Function', category: 'blood', params: [{ parameter: 'TSH', value: '2.5', unit: 'mIU/L', referenceRange: '0.5-5.0', flag: 'normal' }] },
  { name: 'Liver Function', category: 'blood', params: [{ parameter: 'ALT', value: '35', unit: 'U/L', referenceRange: '7-56', flag: 'normal' }] },
  { name: 'Kidney Function', category: 'blood', params: [{ parameter: 'Creatinine', value: '1.1', unit: 'mg/dL', referenceRange: '0.7-1.3', flag: 'normal' }] },
  { name: 'HbA1c', category: 'blood', params: [{ parameter: 'HbA1c', value: '6.8', unit: '%', referenceRange: '<5.7', flag: 'high' }] },
];

const labResults = [];
for (let i = 0; i < 25; i++) {
  const d = new Date('2026-04-12');
  d.setDate(d.getDate() - 60 + i * 3);
  const t = tests[i % tests.length];
  labResults.push({
    labResultId: `LAB-2026-${String(100 + i).padStart(3, '0')}`,
    patientId: patients[i % patients.length],
    doctorId: doctors[i % doctors.length],
    testName: t.name,
    testCategory: t.category,
    testDate: d,
    results: t.params,
    summary: `${t.name} results for patient`,
    status: labStatuses[i % labStatuses.length],
    notes: i % 4 === 0 ? 'Requires follow-up test' : '',
  });
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-medical');
  for (const rx of prescriptions) {
    const exists = await Prescription.findOne({ prescriptionId: rx.prescriptionId });
    if (exists) { console.log('Already exists: ' + rx.prescriptionId); continue; }
    await Prescription.create(rx);
    console.log('Created: ' + rx.prescriptionId);
  }
  for (const lab of labResults) {
    const exists = await LabResult.findOne({ labResultId: lab.labResultId });
    if (exists) { console.log('Already exists: ' + lab.labResultId); continue; }
    await LabResult.create(lab);
    console.log('Created: ' + lab.labResultId + ' - ' + lab.testName);
  }
  console.log('Extra medical seeding complete (' + prescriptions.length + ' rx, ' + labResults.length + ' lab)');
  process.exit(0);
}
seed().catch(e => { console.error(e); process.exit(1); });
