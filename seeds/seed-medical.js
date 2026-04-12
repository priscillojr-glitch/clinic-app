const mongoose = require('mongoose');
const Prescription = require('./shared/models/Prescription');
const LabResult = require('./shared/models/LabResult');

const D1 = new mongoose.Types.ObjectId('aaa000000000000000000001');
const D2 = new mongoose.Types.ObjectId('aaa000000000000000000002');
const P1 = new mongoose.Types.ObjectId('bbb000000000000000000001');
const P2 = new mongoose.Types.ObjectId('bbb000000000000000000002');
const P3 = new mongoose.Types.ObjectId('bbb000000000000000000003');
const P5 = new mongoose.Types.ObjectId('bbb000000000000000000005');

const prescriptions = [
  {
    prescriptionId: 'RX-2026-0001',
    patientId: P1,
    doctorId: D1,
    medications: [
      { name: 'Losartan', dosage: '100mg', frequency: 'Once daily', duration: '30 days', route: 'oral', instructions: 'Take in the morning with food' },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', duration: '30 days', route: 'oral', instructions: 'Take in the evening' }
    ],
    notes: 'For hypertension management. Monitor BP daily.',
    status: 'active',
    prescribedDate: new Date('2026-04-12'),
    expiryDate: new Date('2026-05-12')
  },
  {
    prescriptionId: 'RX-2026-0002',
    patientId: P2,
    doctorId: D1,
    medications: [
      { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', duration: '90 days', route: 'oral', instructions: 'Take with meals' },
      { name: 'Glimepiride', dosage: '2mg', frequency: 'Once daily', duration: '90 days', route: 'oral', instructions: 'Take before breakfast' }
    ],
    notes: 'Diabetes Type 2 management. Check blood sugar before meals.',
    status: 'active',
    prescribedDate: new Date('2026-04-12'),
    expiryDate: new Date('2026-07-12')
  },
  {
    prescriptionId: 'RX-2026-0003',
    patientId: P3,
    doctorId: D2,
    medications: [
      { name: 'Salbutamol Inhaler', dosage: '100mcg', frequency: 'As needed', duration: '60 days', route: 'inhalation', instructions: '2 puffs when experiencing shortness of breath' },
      { name: 'Fluticasone Inhaler', dosage: '250mcg', frequency: 'Twice daily', duration: '60 days', route: 'inhalation', instructions: 'Rinse mouth after use' }
    ],
    notes: 'Asthma maintenance therapy. Use rescue inhaler max 4x daily.',
    status: 'active',
    prescribedDate: new Date('2026-04-12'),
    expiryDate: new Date('2026-06-12')
  },
  {
    prescriptionId: 'RX-2026-0004',
    patientId: P3,
    doctorId: D2,
    medications: [
      { name: 'Sumatriptan', dosage: '50mg', frequency: 'As needed', duration: '30 days', route: 'oral', instructions: 'Take at onset of migraine. Max 2 doses per 24 hours.' }
    ],
    notes: 'For acute migraine episodes. Avoid triggers: bright light, stress.',
    status: 'active',
    prescribedDate: new Date('2026-04-05'),
    expiryDate: new Date('2026-05-05')
  },
  {
    prescriptionId: 'RX-2026-0005',
    patientId: P5,
    doctorId: D1,
    medications: [
      { name: 'Ferrous Sulfate', dosage: '325mg', frequency: 'Once daily', duration: '90 days', route: 'oral', instructions: 'Take on empty stomach with vitamin C for better absorption' },
      { name: 'Folic Acid', dosage: '1mg', frequency: 'Once daily', duration: '90 days', route: 'oral', instructions: 'Take with meals' }
    ],
    notes: 'Iron deficiency anemia. Hemoglobin improving. Recheck CBC in 4 weeks.',
    status: 'active',
    prescribedDate: new Date('2026-04-09'),
    expiryDate: new Date('2026-07-09')
  }
];

const labResults = [
  {
    labResultId: 'LAB-2026-0001',
    patientId: P1,
    doctorId: D1,
    testName: 'Complete Blood Count (CBC)',
    testCategory: 'blood',
    testDate: new Date('2026-03-29'),
    results: [
      { parameter: 'Hemoglobin', value: '14.2', unit: 'g/dL', referenceRange: '12.0-16.0', flag: 'normal' },
      { parameter: 'WBC', value: '7.5', unit: 'x10^9/L', referenceRange: '4.0-11.0', flag: 'normal' },
      { parameter: 'RBC', value: '4.8', unit: 'x10^12/L', referenceRange: '4.0-5.5', flag: 'normal' },
      { parameter: 'Platelets', value: '250', unit: 'x10^9/L', referenceRange: '150-400', flag: 'normal' }
    ],
    summary: 'All values within normal limits',
    status: 'completed',
    notes: 'Routine blood work for hypertension patient'
  },
  {
    labResultId: 'LAB-2026-0002',
    patientId: P2,
    doctorId: D1,
    testName: 'HbA1c',
    testCategory: 'blood',
    testDate: new Date('2026-04-12'),
    results: [
      { parameter: 'HbA1c', value: '7.8', unit: '%', referenceRange: '4.0-5.6', flag: 'high' }
    ],
    summary: 'HbA1c elevated - indicates suboptimal glucose control over past 3 months',
    status: 'completed',
    notes: 'Diabetes monitoring - needs medication adjustment'
  },
  {
    labResultId: 'LAB-2026-0003',
    patientId: P2,
    doctorId: D1,
    testName: 'Fasting Blood Sugar',
    testCategory: 'blood',
    testDate: new Date('2026-04-12'),
    results: [
      { parameter: 'Fasting Glucose', value: '165', unit: 'mg/dL', referenceRange: '70-100', flag: 'high' }
    ],
    summary: 'Fasting blood sugar elevated',
    status: 'completed',
    notes: 'Above target range for diabetic patient'
  },
  {
    labResultId: 'LAB-2026-0004',
    patientId: P5,
    doctorId: D1,
    testName: 'Iron Studies Panel',
    testCategory: 'blood',
    testDate: new Date('2026-04-09'),
    results: [
      { parameter: 'Serum Iron', value: '45', unit: 'mcg/dL', referenceRange: '60-170', flag: 'low' },
      { parameter: 'Ferritin', value: '12', unit: 'ng/mL', referenceRange: '20-200', flag: 'low' },
      { parameter: 'TIBC', value: '450', unit: 'mcg/dL', referenceRange: '250-370', flag: 'high' },
      { parameter: 'Transferrin Saturation', value: '10', unit: '%', referenceRange: '20-50', flag: 'low' }
    ],
    summary: 'Iron deficiency confirmed - serum iron and ferritin low, TIBC elevated',
    status: 'completed',
    notes: 'Consistent with iron deficiency anemia. Improvement from previous results.'
  },
  {
    labResultId: 'LAB-2026-0005',
    patientId: P5,
    doctorId: D1,
    testName: 'Complete Blood Count (CBC)',
    testCategory: 'blood',
    testDate: new Date('2026-04-09'),
    results: [
      { parameter: 'Hemoglobin', value: '10.5', unit: 'g/dL', referenceRange: '12.0-16.0', flag: 'low' },
      { parameter: 'WBC', value: '6.2', unit: 'x10^9/L', referenceRange: '4.0-11.0', flag: 'normal' },
      { parameter: 'RBC', value: '3.8', unit: 'x10^12/L', referenceRange: '4.0-5.5', flag: 'low' },
      { parameter: 'MCV', value: '72', unit: 'fL', referenceRange: '80-100', flag: 'low' },
      { parameter: 'Platelets', value: '310', unit: 'x10^9/L', referenceRange: '150-400', flag: 'normal' }
    ],
    summary: 'Microcytic anemia - Hemoglobin and MCV below normal, consistent with iron deficiency',
    status: 'completed',
    notes: 'Hemoglobin improved from 9.8 last month. Continue iron supplementation.'
  },
  {
    labResultId: 'LAB-2026-0006',
    patientId: P3,
    doctorId: D2,
    testName: 'Pulmonary Function Test',
    testCategory: 'other',
    testDate: new Date('2026-04-12'),
    results: [
      { parameter: 'FEV1', value: '78', unit: '% predicted', referenceRange: '80-120', flag: 'low' },
      { parameter: 'FVC', value: '85', unit: '% predicted', referenceRange: '80-120', flag: 'normal' },
      { parameter: 'FEV1/FVC', value: '72', unit: '%', referenceRange: '70-85', flag: 'normal' }
    ],
    summary: 'Mild obstructive pattern consistent with asthma',
    status: 'completed',
    notes: 'FEV1 slightly below normal. Recommend continued inhaler therapy.'
  },
  {
    labResultId: 'LAB-2026-0007',
    patientId: P1,
    doctorId: D1,
    testName: 'Lipid Panel',
    testCategory: 'blood',
    testDate: new Date('2026-04-12'),
    results: [
      { parameter: 'Total Cholesterol', value: '220', unit: 'mg/dL', referenceRange: '<200', flag: 'high' },
      { parameter: 'LDL', value: '140', unit: 'mg/dL', referenceRange: '<100', flag: 'high' },
      { parameter: 'HDL', value: '55', unit: 'mg/dL', referenceRange: '>40', flag: 'normal' },
      { parameter: 'Triglycerides', value: '180', unit: 'mg/dL', referenceRange: '<150', flag: 'high' }
    ],
    summary: 'Dyslipidemia - elevated total cholesterol, LDL, and triglycerides',
    status: 'pending',
    notes: 'Consider statin therapy given hypertension comorbidity'
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-medical');

  for (const rx of prescriptions) {
    const exists = await Prescription.findOne({ prescriptionId: rx.prescriptionId });
    if (exists) { console.log('Already exists: ' + rx.prescriptionId); continue; }
    await Prescription.create(rx);
    console.log('Created prescription: ' + rx.prescriptionId);
  }

  for (const lab of labResults) {
    const exists = await LabResult.findOne({ labResultId: lab.labResultId });
    if (exists) { console.log('Already exists: ' + lab.labResultId); continue; }
    await LabResult.create(lab);
    console.log('Created lab result: ' + lab.labResultId + ' - ' + lab.testName);
  }

  console.log('Medical seeding complete');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
