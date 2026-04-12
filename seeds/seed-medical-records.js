const mongoose = require('mongoose');
const MedicalRecord = require('./shared/models/MedicalRecord');

const D1 = new mongoose.Types.ObjectId('aaa000000000000000000001'); // Dr. Santos
const D2 = new mongoose.Types.ObjectId('aaa000000000000000000002'); // Dr. Reyes
const P1 = new mongoose.Types.ObjectId('bbb000000000000000000001'); // Maria Cruz
const P2 = new mongoose.Types.ObjectId('bbb000000000000000000002'); // Juan Dela Cruz
const P3 = new mongoose.Types.ObjectId('bbb000000000000000000003'); // Ana Garcia
const P4 = new mongoose.Types.ObjectId('bbb000000000000000000004'); // Pedro Ramirez
const P5 = new mongoose.Types.ObjectId('bbb000000000000000000005'); // Sofia Mendoza

const records = [
  // Maria Cruz (P1) — Hypertension patient
  {
    recordId: 'MR-2026-0001',
    patientId: P1,
    doctorId: D1,
    visitDate: new Date('2026-04-12'),
    chiefComplaint: 'Routine hypertension follow-up',
    symptoms: ['mild headache', 'occasional dizziness'],
    vitalSigns: {
      bloodPressure: '130/85',
      heartRate: 78,
      temperature: 36.8,
      respiratoryRate: 16,
      oxygenSaturation: 98,
      weight: 58,
      height: 160
    },
    diagnosis: [
      { condition: 'Essential Hypertension (controlled)', icdCode: 'I10', notes: 'BP within acceptable range on current regimen' },
      { condition: 'Dyslipidemia', icdCode: 'E78.5', notes: 'Lipid panel ordered; total cholesterol elevated' }
    ],
    treatment: 'Continue Losartan 100mg daily and Amlodipine 5mg. Dietary modification advised — reduce sodium, increase fiber. Statin therapy under consideration pending lipid results.',
    notes: 'Patient adherent to medication. Reports no chest pain or palpitations. BP improved from last visit (145/90).',
    followUpRequired: true,
    followUpDate: new Date('2026-05-12')
  },
  {
    recordId: 'MR-2026-0002',
    patientId: P1,
    doctorId: D1,
    visitDate: new Date('2026-03-29'),
    chiefComplaint: 'Hypertension check-up — BP elevated at home readings',
    symptoms: ['persistent headache', 'dizziness on standing'],
    vitalSigns: {
      bloodPressure: '145/90',
      heartRate: 82,
      temperature: 36.7,
      respiratoryRate: 17,
      oxygenSaturation: 97,
      weight: 59,
      height: 160
    },
    diagnosis: [
      { condition: 'Essential Hypertension (uncontrolled)', icdCode: 'I10', notes: 'BP above target; medication dose adjustment required' }
    ],
    treatment: 'Increased Losartan from 50mg to 100mg daily. Advised home BP monitoring twice daily. Restrict sodium intake below 2g/day.',
    notes: 'Patient reports poor medication compliance in past 2 weeks due to work schedule. Counselled on importance of adherence.',
    followUpRequired: true,
    followUpDate: new Date('2026-04-12')
  },

  // Juan Dela Cruz (P2) — Diabetes Type 2 patient
  {
    recordId: 'MR-2026-0003',
    patientId: P2,
    doctorId: D1,
    visitDate: new Date('2026-04-12'),
    chiefComplaint: 'Diabetes management — increased thirst and urination',
    symptoms: ['polydipsia', 'polyuria', 'fatigue', 'blurred vision'],
    vitalSigns: {
      bloodPressure: '118/76',
      heartRate: 84,
      temperature: 36.6,
      respiratoryRate: 18,
      oxygenSaturation: 99,
      weight: 78,
      height: 175
    },
    diagnosis: [
      { condition: 'Type 2 Diabetes Mellitus (suboptimal control)', icdCode: 'E11.65', notes: 'HbA1c 7.8%, fasting glucose 165 mg/dL — above target' }
    ],
    treatment: 'Increase Metformin to 1000mg twice daily. Add Glimepiride 2mg once daily before breakfast. Strict low-glycemic diet. Daily blood glucose monitoring. Refer to diabetes educator.',
    notes: 'BMI 25.5. Fundoscopic exam clear. No peripheral neuropathy detected. Foot exam normal. Advised daily foot care.',
    followUpRequired: true,
    followUpDate: new Date('2026-05-12')
  },
  {
    recordId: 'MR-2026-0004',
    patientId: P2,
    doctorId: D1,
    visitDate: new Date('2026-03-08'),
    chiefComplaint: 'Routine diabetes check-up',
    symptoms: ['mild fatigue'],
    vitalSigns: {
      bloodPressure: '120/78',
      heartRate: 80,
      temperature: 36.5,
      respiratoryRate: 16,
      oxygenSaturation: 99,
      weight: 79,
      height: 175
    },
    diagnosis: [
      { condition: 'Type 2 Diabetes Mellitus', icdCode: 'E11', notes: 'Stable on current regimen; repeat HbA1c in 4 weeks' }
    ],
    treatment: 'Continue Metformin 500mg twice daily. Diet and exercise counselling. HbA1c and fasting glucose ordered.',
    notes: 'Patient reports moderate exercise 3x per week. Diet poorly controlled — high carbohydrate intake. Education reinforced.',
    followUpRequired: true,
    followUpDate: new Date('2026-04-12')
  },

  // Ana Garcia (P3) — Asthma and Migraine patient
  {
    recordId: 'MR-2026-0005',
    patientId: P3,
    doctorId: D2,
    visitDate: new Date('2026-04-05'),
    chiefComplaint: 'Acute migraine episode with visual aura',
    symptoms: ['severe unilateral headache', 'visual aura', 'photophobia', 'nausea', 'vomiting'],
    vitalSigns: {
      bloodPressure: '125/80',
      heartRate: 92,
      temperature: 36.9,
      respiratoryRate: 18,
      oxygenSaturation: 98,
      weight: 62,
      height: 155
    },
    diagnosis: [
      { condition: 'Migraine with Aura', icdCode: 'G43.1', notes: 'Classic presentation; third episode this month' }
    ],
    treatment: 'Administered Sumatriptan 50mg orally. Dark quiet room advised. Prescribed Sumatriptan for home use (2 tablets per episode, max 2 doses per 24 hours). Discuss prophylactic therapy if frequency continues.',
    notes: 'Patient identifies triggers: stress, disrupted sleep, skipped meals. Trigger diary recommended. Avoid Aspirin due to documented allergy — Sumatriptan is safe alternative.',
    followUpRequired: true,
    followUpDate: new Date('2026-05-05')
  },
  {
    recordId: 'MR-2026-0006',
    patientId: P3,
    doctorId: D2,
    visitDate: new Date('2026-04-12'),
    chiefComplaint: 'Asthma routine review — wheezing episodes at night',
    symptoms: ['nighttime wheezing', 'shortness of breath on exertion', 'dry cough'],
    vitalSigns: {
      bloodPressure: '112/72',
      heartRate: 88,
      temperature: 36.6,
      respiratoryRate: 20,
      oxygenSaturation: 96,
      weight: 62,
      height: 155
    },
    diagnosis: [
      { condition: 'Bronchial Asthma (mild persistent)', icdCode: 'J45.30', notes: 'FEV1 78% predicted — mild obstruction on spirometry' }
    ],
    treatment: 'Continue Salbutamol inhaler (2 puffs as needed) as rescue therapy. Add Fluticasone 250mcg inhaler twice daily for maintenance. Educate on inhaler technique. Advise allergen avoidance (dust mites, cold air).',
    notes: 'Patient demonstrates improper inhaler technique — coaching provided. Peak flow meter prescribed for home monitoring. Avoid triggers: cold air, smoke, strong fumes.',
    followUpRequired: true,
    followUpDate: new Date('2026-06-12')
  },

  // Pedro Ramirez (P4) — Healthy young adult, first visit
  {
    recordId: 'MR-2026-0007',
    patientId: P4,
    doctorId: D1,
    visitDate: new Date('2026-04-12'),
    chiefComplaint: 'Annual physical examination — no specific complaints',
    symptoms: [],
    vitalSigns: {
      bloodPressure: '115/72',
      heartRate: 70,
      temperature: 36.6,
      respiratoryRate: 15,
      oxygenSaturation: 99,
      weight: 72,
      height: 170
    },
    diagnosis: [
      { condition: 'Encounter for General Adult Medical Examination', icdCode: 'Z00.00', notes: 'No acute findings. All systems within normal limits.' }
    ],
    treatment: 'No pharmacological treatment required. Continue regular exercise (150 min/week moderate intensity). Balanced diet advised. Flu vaccination recommended.',
    notes: 'BMI 24.9 — within healthy range. Dentition and vision screen normal. No family history of chronic illness noted. Baseline CBC and metabolic panel ordered.',
    followUpRequired: false
  },

  // Sofia Mendoza (P5) — Iron deficiency anemia patient
  {
    recordId: 'MR-2026-0008',
    patientId: P5,
    doctorId: D1,
    visitDate: new Date('2026-04-09'),
    chiefComplaint: 'Anemia follow-up — fatigue and pallor persisting',
    symptoms: ['fatigue', 'pallor', 'shortness of breath on exertion', 'cold hands and feet', 'brittle nails'],
    vitalSigns: {
      bloodPressure: '105/68',
      heartRate: 96,
      temperature: 36.4,
      respiratoryRate: 18,
      oxygenSaturation: 97,
      weight: 55,
      height: 163
    },
    diagnosis: [
      { condition: 'Iron Deficiency Anemia', icdCode: 'D50.9', notes: 'Hemoglobin 10.5 g/dL (up from 9.8 last month), serum ferritin 12 ng/mL — still low' }
    ],
    treatment: 'Continue Ferrous Sulfate 325mg once daily on empty stomach with vitamin C. Continue Folic Acid 1mg daily with meals. Encourage iron-rich diet (red meat, legumes, leafy greens). Avoid tea or coffee within 1 hour of iron tablet.',
    notes: 'Hemoglobin improving from 9.8 → 10.5 g/dL — response to iron therapy confirmed. Continue current regimen. Repeat CBC and iron studies in 4 weeks. Note: patient has latex allergy — use latex-free gloves.',
    followUpRequired: true,
    followUpDate: new Date('2026-05-09')
  },
  {
    recordId: 'MR-2026-0009',
    patientId: P5,
    doctorId: D1,
    visitDate: new Date('2026-03-01'),
    chiefComplaint: 'Unusual fatigue and dizziness for 3 weeks',
    symptoms: ['severe fatigue', 'dizziness', 'pallor', 'palpitations', 'decreased appetite'],
    vitalSigns: {
      bloodPressure: '100/65',
      heartRate: 102,
      temperature: 36.3,
      respiratoryRate: 19,
      oxygenSaturation: 96,
      weight: 54,
      height: 163
    },
    diagnosis: [
      { condition: 'Iron Deficiency Anemia (newly diagnosed)', icdCode: 'D50.9', notes: 'Hemoglobin 9.8 g/dL, ferritin 8 ng/mL — severe iron deficiency' }
    ],
    treatment: 'Start Ferrous Sulfate 325mg daily. Start Folic Acid 1mg daily. High-iron diet counselling. Investigate for source of blood loss — gynaecological review ordered.',
    notes: 'Dietary history reveals inadequate iron intake. Menstrual history suggests heavy menstrual bleeding as likely cause. Referred to OB-GYN for further evaluation. Note: latex allergy documented.',
    followUpRequired: true,
    followUpDate: new Date('2026-04-09')
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-medical');

  for (const record of records) {
    const exists = await MedicalRecord.findOne({ recordId: record.recordId });
    if (exists) { console.log('Already exists: ' + record.recordId); continue; }
    await MedicalRecord.create(record);
    console.log('Created medical record: ' + record.recordId + ' — ' + record.chiefComplaint);
  }

  console.log('Medical records seeding complete');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
