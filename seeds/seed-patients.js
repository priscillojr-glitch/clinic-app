const mongoose = require('mongoose');
const Patient = require('./shared/models/Patient');

const patients = [
  {
    _id: new mongoose.Types.ObjectId('bbb000000000000000000001'),
    patientId: 'PAT-2026-001',
    firstName: 'Maria',
    lastName: 'Cruz',
    email: 'maria.cruz@email.com',
    phone: '+63 912 111 2222',
    dateOfBirth: new Date('1985-03-15'),
    gender: 'female',
    address: '123 Rizal St',
    city: 'Quezon City',
    state: 'Metro Manila',
    zipCode: '1100',
    bloodType: 'O+',
    height: 160,
    weight: 58,
    allergies: ['Penicillin'],
    medicalHistory: [
      { condition: 'Hypertension', diagnosisDate: new Date('2020-06-01'), status: 'ongoing' }
    ],
    emergencyContact: { name: 'Pedro Cruz', relationship: 'Husband', phone: '+63 912 333 4444' },
    insuranceProvider: 'PhilHealth',
    insurancePolicyNumber: 'PH-100001'
  },
  {
    _id: new mongoose.Types.ObjectId('bbb000000000000000000002'),
    patientId: 'PAT-2026-002',
    firstName: 'Juan',
    lastName: 'Dela Cruz',
    email: 'juan.delacruz@email.com',
    phone: '+63 917 555 6666',
    dateOfBirth: new Date('1990-08-22'),
    gender: 'male',
    address: '456 Mabini Ave',
    city: 'Makati',
    state: 'Metro Manila',
    zipCode: '1200',
    bloodType: 'A+',
    height: 175,
    weight: 78,
    allergies: [],
    medicalHistory: [
      { condition: 'Diabetes Type 2', diagnosisDate: new Date('2022-01-15'), status: 'ongoing' }
    ],
    emergencyContact: { name: 'Ana Dela Cruz', relationship: 'Wife', phone: '+63 917 777 8888' },
    insuranceProvider: 'PhilHealth',
    insurancePolicyNumber: 'PH-100002'
  },
  {
    _id: new mongoose.Types.ObjectId('bbb000000000000000000003'),
    patientId: 'PAT-2026-003',
    firstName: 'Ana',
    lastName: 'Garcia',
    email: 'ana.garcia@email.com',
    phone: '+63 918 222 3333',
    dateOfBirth: new Date('1978-11-05'),
    gender: 'female',
    address: '789 Bonifacio Blvd',
    city: 'Taguig',
    state: 'Metro Manila',
    zipCode: '1630',
    bloodType: 'B+',
    height: 155,
    weight: 62,
    allergies: ['Sulfa drugs', 'Aspirin'],
    medicalHistory: [
      { condition: 'Asthma', diagnosisDate: new Date('2005-04-10'), status: 'ongoing' },
      { condition: 'Migraine', diagnosisDate: new Date('2018-09-20'), status: 'ongoing' }
    ],
    emergencyContact: { name: 'Carlos Garcia', relationship: 'Son', phone: '+63 918 444 5555' },
    insuranceProvider: 'Maxicare',
    insurancePolicyNumber: 'MC-200003'
  },
  {
    _id: new mongoose.Types.ObjectId('bbb000000000000000000004'),
    patientId: 'PAT-2026-004',
    firstName: 'Pedro',
    lastName: 'Ramirez',
    email: 'pedro.ramirez@email.com',
    phone: '+63 919 666 7777',
    dateOfBirth: new Date('2000-05-30'),
    gender: 'male',
    address: '321 Aguinaldo St',
    city: 'Pasig',
    state: 'Metro Manila',
    zipCode: '1600',
    bloodType: 'AB+',
    height: 170,
    weight: 72,
    allergies: [],
    medicalHistory: [],
    emergencyContact: { name: 'Rosa Ramirez', relationship: 'Mother', phone: '+63 919 888 9999' },
    insuranceProvider: 'Intellicare',
    insurancePolicyNumber: 'IC-300004'
  },
  {
    _id: new mongoose.Types.ObjectId('bbb000000000000000000005'),
    patientId: 'PAT-2026-005',
    firstName: 'Sofia',
    lastName: 'Mendoza',
    email: 'sofia.mendoza@email.com',
    phone: '+63 920 111 0000',
    dateOfBirth: new Date('1995-12-18'),
    gender: 'female',
    address: '654 Luna St',
    city: 'Mandaluyong',
    state: 'Metro Manila',
    zipCode: '1550',
    bloodType: 'O-',
    height: 163,
    weight: 55,
    allergies: ['Latex'],
    medicalHistory: [
      { condition: 'Anemia', diagnosisDate: new Date('2023-03-01'), status: 'ongoing' }
    ],
    emergencyContact: { name: 'Luis Mendoza', relationship: 'Father', phone: '+63 920 222 3330' },
    insuranceProvider: 'PhilHealth',
    insurancePolicyNumber: 'PH-100005'
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-patients');

  for (const p of patients) {
    const exists = await Patient.findOne({ patientId: p.patientId });
    if (exists) { console.log('Already exists: ' + p.patientId); continue; }
    await Patient.create(p);
    console.log('Created patient: ' + p.firstName + ' ' + p.lastName + ' (' + p.patientId + ')');
  }

  console.log('Patient seeding complete');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
