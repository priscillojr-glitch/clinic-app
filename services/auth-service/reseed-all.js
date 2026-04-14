'use strict';
/**
 * reseed-all.js
 * Full reset and reseed: clinic, superadmin, all staff, patients (50),
 * appointments, billing, medical records, and inventory.
 *
 * Run inside auth-service container:
 *   docker cp services/auth-service/reseed-all.js clinic-auth-service:/app/reseed-all.js
 *   docker exec clinic-auth-service node /app/reseed-all.js
 *
 * ┌─────────────────────┬──────────────────────┬─────────────────┐
 * │ Role                │ Login ID             │ Password        │
 * ├─────────────────────┼──────────────────────┼─────────────────┤
 * │ super-admin         │ superadmin           │ superadmin123   │
 * │ admin               │ adminuser            │ admin123        │
 * │ doctor              │ mariasantos          │ doctor123       │
 * │ doctor              │ juanreyes            │ doctor123       │
 * │ nurse               │ nurseuser            │ nurse123        │
 * │ receptionist        │ receptionistuser     │ receptionist123 │
 * ├─────────────────────┼──────────────────────┼─────────────────┤
 * │ patient             │ mariacruz            │ patient123      │
 * │ patient             │ juandelacruz         │ patient123      │
 * │ patient             │ anagarcia            │ patient123      │
 * │ patient             │ pedroramirez         │ patient123      │
 * │ patient             │ sofiamendoza         │ patient123      │
 * │ patient             │ robertoaquino        │ patient123      │
 * │ patient             │ carmelatorres        │ patient123      │
 * │ patient             │ eduardosantos        │ patient123      │
 * │ patient             │ marisolreyes         │ patient123      │
 * │ patient             │ benjaminlim          │ patient123      │
 * └─────────────────────┴──────────────────────┴─────────────────┘
 */

const mongoose = require('mongoose');

const BASE = 'mongodb://mongodb:27017';

// ─── helpers ─────────────────────────────────────────────────────────────────

async function connect(db) {
  await mongoose.connect(`${BASE}/${db}`);
  console.log(`\n=== Connected to ${db} ===`);
}

async function disconnect() {
  await mongoose.disconnect();
  Object.keys(mongoose.models).forEach(k => delete mongoose.models[k]);
}

// ─── Fixed ObjectIds ─────────────────────────────────────────────────────────

const CLINIC_ID     = new mongoose.Types.ObjectId('ccc000000000000000000001');
const SUPERADMIN_ID = new mongoose.Types.ObjectId('fff000000000000000000001');
const ADMIN_ID      = new mongoose.Types.ObjectId('eee000000000000000000001');
const D1            = new mongoose.Types.ObjectId('aaa000000000000000000001'); // Dr. Santos
const D2            = new mongoose.Types.ObjectId('aaa000000000000000000002'); // Dr. Reyes
const NURSE_ID      = new mongoose.Types.ObjectId('ddd000000000000000000001');
const RECEP_ID      = new mongoose.Types.ObjectId('ddd000000000000000000002');

const P1  = new mongoose.Types.ObjectId('bbb000000000000000000001');
const P2  = new mongoose.Types.ObjectId('bbb000000000000000000002');
const P3  = new mongoose.Types.ObjectId('bbb000000000000000000003');
const P4  = new mongoose.Types.ObjectId('bbb000000000000000000004');
const P5  = new mongoose.Types.ObjectId('bbb000000000000000000005');
const P6  = new mongoose.Types.ObjectId('bbb000000000000000000006');
const P7  = new mongoose.Types.ObjectId('bbb000000000000000000007');
const P8  = new mongoose.Types.ObjectId('bbb000000000000000000008');
const P9  = new mongoose.Types.ObjectId('bbb000000000000000000009');
const P10 = new mongoose.Types.ObjectId('bbb00000000000000000000a');

// Helper: clinic membership entry
const cm = (role) => [{ clinicId: CLINIC_ID, role, isActive: true, joinedAt: new Date() }];

// ─── 1. clinic-auth ───────────────────────────────────────────────────────────

async function reseedAuth() {
  await connect('clinic-auth');
  const User   = require('./shared/models/User');
  const Clinic = require('./shared/models/Clinic');

  await User.deleteMany({});
  await Clinic.deleteMany({});
  console.log('Cleared all users and clinics');

  // ── Clinic ────────────────────────────────────────────────────────────────
  await Clinic.create({
    _id: CLINIC_ID,
    clinicId: 'CLN-DEMO-001',
    name: 'Demo Clinic',
    email: 'demo@clinic.com',
    phone: '+63 2 8123 4567',
    address: '1 Health Avenue',
    city: 'Quezon City',
    state: 'Metro Manila',
    zipCode: '1100',
    specializations: ['General Medicine', 'Pediatrics'],
    isActive: true,
    ownerId: ADMIN_ID,
  });
  console.log('Created clinic: Demo Clinic (CLN-DEMO-001)');

  // ── Super Admin ───────────────────────────────────────────────────────────
  await User.create({
    _id: SUPERADMIN_ID,
    firstName: 'Super', lastName: 'Admin',
    email: 'superadmin@system.com',
    loginId: 'superadmin',
    password: 'superadmin123',
    phone: '+63 2 8000 0001',
    role: 'super-admin',
    isActive: true,
  });
  console.log('Created super-admin: superadmin');

  // ── Clinic Admin ──────────────────────────────────────────────────────────
  await User.create({
    _id: ADMIN_ID,
    firstName: 'Admin', lastName: 'User',
    email: 'admin@democlinic.com',
    loginId: 'adminuser',
    password: 'admin123',
    phone: '+63 2 8000 0002',
    role: 'admin',
    isActive: true,
    clinics: cm('admin'),
  });
  console.log('Created admin: adminuser');

  // ── Doctors ───────────────────────────────────────────────────────────────
  await User.create({
    _id: D1,
    firstName: 'Maria', lastName: 'Santos',
    email: 'maria.santos@democlinic.com',
    loginId: 'mariasantos',
    password: 'doctor123',
    phone: '+63 917 123 4567',
    role: 'doctor',
    specialization: 'General Medicine',
    licenseNumber: 'PRC-0012345',
    gender: 'female',
    isActive: true,
    clinics: cm('doctor'),
  });
  await User.create({
    _id: D2,
    firstName: 'Juan', lastName: 'Reyes',
    email: 'juan.reyes@democlinic.com',
    loginId: 'juanreyes',
    password: 'doctor123',
    phone: '+63 918 987 6543',
    role: 'doctor',
    specialization: 'Pediatrics',
    licenseNumber: 'PRC-0054321',
    gender: 'male',
    isActive: true,
    clinics: cm('doctor'),
  });
  console.log('Created doctors: mariasantos, juanreyes');

  // ── Nurse ─────────────────────────────────────────────────────────────────
  await User.create({
    _id: NURSE_ID,
    firstName: 'Rose', lastName: 'Fernandez',
    email: 'rose.fernandez@democlinic.com',
    loginId: 'nurseuser',
    password: 'nurse123',
    phone: '+63 919 111 2222',
    role: 'nurse',
    gender: 'female',
    isActive: true,
    clinics: cm('nurse'),
  });
  console.log('Created nurse: nurseuser');

  // ── Receptionist ──────────────────────────────────────────────────────────
  await User.create({
    _id: RECEP_ID,
    firstName: 'Jenny', lastName: 'Cruz',
    email: 'jenny.cruz@democlinic.com',
    loginId: 'receptionistuser',
    password: 'receptionist123',
    phone: '+63 920 333 4444',
    role: 'receptionist',
    gender: 'female',
    isActive: true,
    clinics: cm('receptionist'),
  });
  console.log('Created receptionist: receptionistuser');

  // ── Patient auth accounts (10 base patients) ──────────────────────────────
  const patientDefs = [
    { fn: 'Maria',    ln: 'Cruz',      loginId: 'mariacruz',       email: 'maria.cruz@email.com',      phone: '+63 912 111 2222', g: 'female' },
    { fn: 'Juan',     ln: 'Dela Cruz', loginId: 'juandelacruz',    email: 'juan.delacruz@email.com',   phone: '+63 917 555 6666', g: 'male'   },
    { fn: 'Ana',      ln: 'Garcia',    loginId: 'anagarcia',       email: 'ana.garcia@email.com',      phone: '+63 918 222 3333', g: 'female' },
    { fn: 'Pedro',    ln: 'Ramirez',   loginId: 'pedroramirez',    email: 'pedro.ramirez@email.com',   phone: '+63 919 666 7777', g: 'male'   },
    { fn: 'Sofia',    ln: 'Mendoza',   loginId: 'sofiamendoza',    email: 'sofia.mendoza@email.com',   phone: '+63 920 111 0000', g: 'female' },
    { fn: 'Roberto',  ln: 'Aquino',    loginId: 'robertoaquino',   email: 'roberto.aquino@email.com',  phone: '+63 921 222 3333', g: 'male'   },
    { fn: 'Carmela',  ln: 'Torres',    loginId: 'carmelatorres',   email: 'carmela.torres@email.com',  phone: '+63 922 444 5555', g: 'female' },
    { fn: 'Eduardo',  ln: 'Santos',    loginId: 'eduardosantos',   email: 'eduardo.santos@email.com',  phone: '+63 923 666 7777', g: 'male'   },
    { fn: 'Marisol',  ln: 'Reyes',     loginId: 'marisolreyes',    email: 'marisol.reyes@email.com',   phone: '+63 924 888 9999', g: 'female' },
    { fn: 'Benjamin', ln: 'Lim',       loginId: 'benjaminlim',     email: 'benjamin.lim@email.com',    phone: '+63 925 000 1111', g: 'male'   },
  ];
  for (const p of patientDefs) {
    await User.create({
      firstName: p.fn, lastName: p.ln,
      email: p.email, loginId: p.loginId, password: 'patient123',
      phone: p.phone, role: 'patient', gender: p.g,
      isActive: true, clinics: cm('patient'),
    });
  }
  console.log(`Created ${patientDefs.length} patient auth accounts`);

  await disconnect();
}

// ─── 2. clinic-patients ───────────────────────────────────────────────────────

async function reseedPatients() {
  await connect('clinic-patients');
  const Patient = require('./shared/models/Patient');
  await Patient.deleteMany({});
  console.log('Cleared patients');

  const basePatients = [
    {
      _id: P1, clinicId: CLINIC_ID, patientId: 'PAT-2026-001',
      firstName: 'Maria', lastName: 'Cruz',
      email: 'maria.cruz@email.com', phone: '+63 912 111 2222',
      dateOfBirth: new Date('1985-03-15'), gender: 'female',
      address: '123 Rizal St', city: 'Quezon City', state: 'Metro Manila', zipCode: '1100',
      bloodType: 'O+', height: 160, weight: 58,
      allergies: ['Penicillin'],
      medicalHistory: [{ condition: 'Hypertension', diagnosisDate: new Date('2020-06-01'), status: 'ongoing' }],
      emergencyContact: { name: 'Pedro Cruz', relationship: 'Husband', phone: '+63 912 333 4444' },
      insuranceProvider: 'PhilHealth', insurancePolicyNumber: 'PH-100001',
    },
    {
      _id: P2, clinicId: CLINIC_ID, patientId: 'PAT-2026-002',
      firstName: 'Juan', lastName: 'Dela Cruz',
      email: 'juan.delacruz@email.com', phone: '+63 917 555 6666',
      dateOfBirth: new Date('1990-08-22'), gender: 'male',
      address: '456 Mabini Ave', city: 'Makati', state: 'Metro Manila', zipCode: '1200',
      bloodType: 'A+', height: 175, weight: 78,
      allergies: [],
      medicalHistory: [{ condition: 'Diabetes Type 2', diagnosisDate: new Date('2022-01-15'), status: 'ongoing' }],
      emergencyContact: { name: 'Ana Dela Cruz', relationship: 'Wife', phone: '+63 917 777 8888' },
      insuranceProvider: 'PhilHealth', insurancePolicyNumber: 'PH-100002',
    },
    {
      _id: P3, clinicId: CLINIC_ID, patientId: 'PAT-2026-003',
      firstName: 'Ana', lastName: 'Garcia',
      email: 'ana.garcia@email.com', phone: '+63 918 222 3333',
      dateOfBirth: new Date('1978-11-05'), gender: 'female',
      address: '789 Bonifacio Blvd', city: 'Taguig', state: 'Metro Manila', zipCode: '1630',
      bloodType: 'B+', height: 155, weight: 62,
      allergies: ['Sulfa drugs', 'Aspirin'],
      medicalHistory: [
        { condition: 'Asthma', diagnosisDate: new Date('2005-04-10'), status: 'ongoing' },
        { condition: 'Migraine', diagnosisDate: new Date('2018-09-20'), status: 'ongoing' },
      ],
      emergencyContact: { name: 'Carlos Garcia', relationship: 'Son', phone: '+63 918 444 5555' },
      insuranceProvider: 'Maxicare', insurancePolicyNumber: 'MC-200003',
    },
    {
      _id: P4, clinicId: CLINIC_ID, patientId: 'PAT-2026-004',
      firstName: 'Pedro', lastName: 'Ramirez',
      email: 'pedro.ramirez@email.com', phone: '+63 919 666 7777',
      dateOfBirth: new Date('2000-05-30'), gender: 'male',
      address: '321 Aguinaldo St', city: 'Pasig', state: 'Metro Manila', zipCode: '1600',
      bloodType: 'AB+', height: 170, weight: 72,
      allergies: [],
      medicalHistory: [],
      emergencyContact: { name: 'Rosa Ramirez', relationship: 'Mother', phone: '+63 919 888 9999' },
      insuranceProvider: 'Intellicare', insurancePolicyNumber: 'IC-300004',
    },
    {
      _id: P5, clinicId: CLINIC_ID, patientId: 'PAT-2026-005',
      firstName: 'Sofia', lastName: 'Mendoza',
      email: 'sofia.mendoza@email.com', phone: '+63 920 111 0000',
      dateOfBirth: new Date('1995-12-18'), gender: 'female',
      address: '654 Luna St', city: 'Mandaluyong', state: 'Metro Manila', zipCode: '1550',
      bloodType: 'O-', height: 163, weight: 55,
      allergies: ['Latex'],
      medicalHistory: [{ condition: 'Anemia', diagnosisDate: new Date('2023-03-01'), status: 'ongoing' }],
      emergencyContact: { name: 'Luis Mendoza', relationship: 'Father', phone: '+63 920 222 3330' },
      insuranceProvider: 'PhilHealth', insurancePolicyNumber: 'PH-100005',
    },
    {
      _id: P6, clinicId: CLINIC_ID, patientId: 'PAT-2026-006',
      firstName: 'Roberto', lastName: 'Aquino',
      email: 'roberto.aquino@email.com', phone: '+63 921 222 3333',
      dateOfBirth: new Date('1975-07-14'), gender: 'male',
      address: '987 Legaspi St', city: 'Pasay', state: 'Metro Manila', zipCode: '1300',
      bloodType: 'B-', height: 172, weight: 80,
      allergies: ['Aspirin'],
      medicalHistory: [{ condition: 'Coronary Artery Disease', diagnosisDate: new Date('2019-03-20'), status: 'ongoing' }],
      emergencyContact: { name: 'Linda Aquino', relationship: 'Wife', phone: '+63 921 444 5555' },
      insuranceProvider: 'Maxicare', insurancePolicyNumber: 'MC-200006',
    },
    {
      _id: P7, clinicId: CLINIC_ID, patientId: 'PAT-2026-007',
      firstName: 'Carmela', lastName: 'Torres',
      email: 'carmela.torres@email.com', phone: '+63 922 444 5555',
      dateOfBirth: new Date('1988-02-28'), gender: 'female',
      address: '147 Lakandula St', city: 'Paranaque', state: 'Metro Manila', zipCode: '1700',
      bloodType: 'A-', height: 158, weight: 52,
      allergies: [],
      medicalHistory: [{ condition: 'Hypothyroidism', diagnosisDate: new Date('2021-11-01'), status: 'ongoing' }],
      emergencyContact: { name: 'Manuel Torres', relationship: 'Brother', phone: '+63 922 666 7777' },
      insuranceProvider: 'MediCard', insurancePolicyNumber: 'MD-400007',
    },
    {
      _id: P8, clinicId: CLINIC_ID, patientId: 'PAT-2026-008',
      firstName: 'Eduardo', lastName: 'Santos',
      email: 'eduardo.santos@email.com', phone: '+63 923 666 7777',
      dateOfBirth: new Date('1965-09-10'), gender: 'male',
      address: '258 Malabon St', city: 'Caloocan', state: 'Metro Manila', zipCode: '1400',
      bloodType: 'O+', height: 168, weight: 85,
      allergies: ['Codeine'],
      medicalHistory: [
        { condition: 'COPD', diagnosisDate: new Date('2018-07-15'), status: 'ongoing' },
        { condition: 'Hypertension', diagnosisDate: new Date('2016-02-10'), status: 'ongoing' },
      ],
      emergencyContact: { name: 'Gloria Santos', relationship: 'Wife', phone: '+63 923 888 9999' },
      insuranceProvider: 'PhilHealth', insurancePolicyNumber: 'PH-100008',
    },
    {
      _id: P9, clinicId: CLINIC_ID, patientId: 'PAT-2026-009',
      firstName: 'Marisol', lastName: 'Reyes',
      email: 'marisol.reyes@email.com', phone: '+63 924 888 9999',
      dateOfBirth: new Date('1998-04-22'), gender: 'female',
      address: '369 Del Pilar St', city: 'Las Pinas', state: 'Metro Manila', zipCode: '1750',
      bloodType: 'AB-', height: 161, weight: 50,
      allergies: ['Shellfish'],
      medicalHistory: [],
      emergencyContact: { name: 'Corazon Reyes', relationship: 'Mother', phone: '+63 924 000 1111' },
      insuranceProvider: 'Intellicare', insurancePolicyNumber: 'IC-300009',
    },
    {
      _id: P10, clinicId: CLINIC_ID, patientId: 'PAT-2026-010',
      firstName: 'Benjamin', lastName: 'Lim',
      email: 'benjamin.lim@email.com', phone: '+63 925 000 1111',
      dateOfBirth: new Date('1982-12-03'), gender: 'male',
      address: '741 Osmena St', city: 'Muntinlupa', state: 'Metro Manila', zipCode: '1770',
      bloodType: 'A+', height: 174, weight: 77,
      allergies: ['NSAIDs'],
      medicalHistory: [
        { condition: 'Gout', diagnosisDate: new Date('2020-08-25'), status: 'ongoing' },
        { condition: 'Hypercholesterolemia', diagnosisDate: new Date('2021-03-14'), status: 'ongoing' },
      ],
      emergencyContact: { name: 'Alice Lim', relationship: 'Wife', phone: '+63 925 222 3333' },
      insuranceProvider: 'Cocolife', insurancePolicyNumber: 'CO-500010',
    },
  ];

  // 40 generated extra patients (PAT-2026-101 ... PAT-2026-140)
  const firstNames = [
    'Carlo','Liza','Ramon','Jasmine','Miguel','Angela','Rafael','Camille','Diego','Patricia',
    'Enrique','Bianca','Gabriel','Denise','Lorenzo','Faith','Marco','Samantha','Andres','Nicole',
    'Kevin','Hannah','Christian','Vanessa','Joshua','Theresa','Francis','Rowena','Allen','Maricel',
    'Dennis','Leah','Victor','Joanna','Raymond','Christine','Jerome','Donna','Ariel','Irene',
  ];
  const lastNames = [
    'Bautista','Villanueva','Flores','Torres','Lopez','Gonzales','Castro','Rivera',
    'Soriano','Navarro','Pascual','Salazar','Ramos','Dizon','Aguilar','Perez','Mercado',
    'Tan','Sy','Chua','Ong','De Leon','Dela Torre','Nieva','Briones',
    'Ocampo','Manalo','Guzman','Domingo','Tolentino','Espinosa','Coronado','Miranda',
    'Villarreal','Hernandez','Serrano','Castillo','Morales','Jimenez','Romero',
  ];
  const bloodTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
  const cities    = ['Quezon City','Makati','Taguig','Pasig','Mandaluyong','Pasay','Paranaque','Las Pinas','Muntinlupa','Caloocan'];
  const insurers  = ['PhilHealth','Maxicare','Intellicare','MediCard','Cocolife'];
  const streets   = ['Rizal','Mabini','Bonifacio','Aguinaldo','Luna','Del Pilar','Quezon','Osmena','Roxas','Laurel'];

  const extraPatients = firstNames.map((fn, i) => {
    const ln = lastNames[i % lastNames.length];
    return {
      clinicId: CLINIC_ID,
      patientId: `PAT-2026-${String(101 + i).padStart(3, '0')}`,
      firstName: fn, lastName: ln,
      email: `${fn.toLowerCase()}.${ln.toLowerCase().replace(/\s/g, '')}${i + 1}@email.com`,
      phone: `+63 9${String(11 + i).padStart(2, '0')} ${String(200 + i * 3).padStart(3, '0')} ${String(5000 + i * 7).padStart(4, '0')}`,
      dateOfBirth: new Date(1968 + (i * 2) % 38, i % 12, (i % 28) + 1),
      gender: i % 2 === 0 ? 'male' : 'female',
      address: `${200 + i * 10} ${streets[i % streets.length]} St`,
      city: cities[i % cities.length], state: 'Metro Manila',
      zipCode: String(1100 + (i * 50) % 700),
      bloodType: bloodTypes[i % bloodTypes.length],
      height: 150 + (i % 30), weight: 50 + (i % 40),
      allergies: i % 6 === 0 ? ['Penicillin'] : i % 9 === 0 ? ['Aspirin'] : [],
      medicalHistory: i % 5 === 0 ? [{ condition: 'Hypertension', diagnosisDate: new Date(2018 + (i % 5), 0, 1), status: 'ongoing' }] : [],
      emergencyContact: { name: `Emergency Contact ${i + 1}`, relationship: 'Relative', phone: `+63 920 ${String(200 + i).padStart(3, '0')} 0000` },
      insuranceProvider: insurers[i % insurers.length],
      insurancePolicyNumber: `INS-${String(700 + i).padStart(6, '0')}`,
    };
  });

  const allPatients = [...basePatients, ...extraPatients];
  await Patient.insertMany(allPatients);
  console.log(`Inserted ${allPatients.length} patients`);

  await disconnect();
}

// ─── 3. clinic-appointments ───────────────────────────────────────────────────

async function reseedAppointments() {
  await connect('clinic-appointments');
  const Appointment = require('./shared/models/Appointment');
  await Appointment.deleteMany({});
  console.log('Cleared appointments');

  const today = new Date('2026-04-14');
  const mkDate = (daysOffset, hour, minute = 0) => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysOffset);
    d.setHours(hour, minute, 0, 0);
    return d;
  };

  const baseAppointments = [
    // Today's appointments
    { appointmentId: 'APT-2026-0001', clinicId: CLINIC_ID, patientId: P1, doctorId: D1, appointmentDate: mkDate(0, 9, 0),  duration: 30, reason: 'Hypertension follow-up',           status: 'completed',   checkedInAt: mkDate(0, 8, 45), completedAt: mkDate(0, 9, 25),  symptoms: ['headache', 'dizziness'],          diagnosis: 'Controlled hypertension, BP 130/85',              treatment: 'Continue medication, reduce sodium intake', followUpRequired: true, followUpDate: mkDate(30, 9, 0)  },
    { appointmentId: 'APT-2026-0002', clinicId: CLINIC_ID, patientId: P2, doctorId: D1, appointmentDate: mkDate(0, 10, 0), duration: 30, reason: 'Diabetes check-up',                status: 'in-progress', checkedInAt: mkDate(0, 9, 50),                                  symptoms: ['frequent urination', 'fatigue'],  notes: 'Fasting blood sugar test ordered'                                                                                                   },
    { appointmentId: 'APT-2026-0003', clinicId: CLINIC_ID, patientId: P3, doctorId: D2, appointmentDate: mkDate(0, 10, 30),duration: 30, reason: 'Asthma management',               status: 'checked-in',  checkedInAt: mkDate(0, 10, 15),                                 symptoms: ['wheezing', 'shortness of breath']                                                                                                                                           },
    { appointmentId: 'APT-2026-0004', clinicId: CLINIC_ID, patientId: P4, doctorId: D1, appointmentDate: mkDate(0, 14, 0), duration: 30, reason: 'Annual physical exam',             status: 'scheduled',   notes: 'First visit, new patient'                                                                                                                                                                                           },
    { appointmentId: 'APT-2026-0005', clinicId: CLINIC_ID, patientId: P5, doctorId: D2, appointmentDate: mkDate(0, 15, 0), duration: 30, reason: 'Anemia follow-up',                 status: 'scheduled',   symptoms: ['fatigue', 'pale skin']                                                                                                                                                                                               },
    { appointmentId: 'APT-2026-0006', clinicId: CLINIC_ID, patientId: P6, doctorId: D1, appointmentDate: mkDate(0, 11, 0), duration: 45, reason: 'Cardiac follow-up',                status: 'scheduled'                                                                                                                                                                                                                                },
    { appointmentId: 'APT-2026-0007', clinicId: CLINIC_ID, patientId: P7, doctorId: D2, appointmentDate: mkDate(0, 13, 0), duration: 30, reason: 'Thyroid medication review',        status: 'scheduled'                                                                                                                                                                                                                                },
    { appointmentId: 'APT-2026-0008', clinicId: CLINIC_ID, patientId: P8, doctorId: D1, appointmentDate: mkDate(0, 16, 0), duration: 30, reason: 'COPD routine check',               status: 'scheduled'                                                                                                                                                                                                                                },
    // Past appointments
    { appointmentId: 'APT-2026-0009', clinicId: CLINIC_ID, patientId: P1, doctorId: D1, appointmentDate: mkDate(-14, 9, 0), duration: 30, reason: 'Hypertension check-up',           status: 'completed',   checkedInAt: mkDate(-14, 8, 50), completedAt: mkDate(-14, 9, 28), diagnosis: 'BP slightly elevated',           treatment: 'Increased Losartan to 100mg daily'                                                                                     },
    { appointmentId: 'APT-2026-0010', clinicId: CLINIC_ID, patientId: P3, doctorId: D2, appointmentDate: mkDate(-7, 11, 0), duration: 30, reason: 'Migraine episode',                status: 'completed',   checkedInAt: mkDate(-7, 10, 55), completedAt: mkDate(-7, 11, 30),  diagnosis: 'Acute migraine with aura',     treatment: 'Prescribed Sumatriptan, advised rest'                                                                                 },
    { appointmentId: 'APT-2026-0011', clinicId: CLINIC_ID, patientId: P5, doctorId: D1, appointmentDate: mkDate(-3, 14, 0), duration: 30, reason: 'Anemia blood work review',        status: 'completed',   checkedInAt: mkDate(-3, 13, 55), completedAt: mkDate(-3, 14, 25),  diagnosis: 'Iron deficiency improving',    treatment: 'Continue iron supplements'                                                                                            },
    { appointmentId: 'APT-2026-0012', clinicId: CLINIC_ID, patientId: P4, doctorId: D2, appointmentDate: mkDate(-5, 10, 0), duration: 30, reason: 'General consultation',            status: 'cancelled',   notes: 'Patient called to cancel'                                                                                                                                                                                           },
    { appointmentId: 'APT-2026-0013', clinicId: CLINIC_ID, patientId: P2, doctorId: D2, appointmentDate: mkDate(-2, 15, 0), duration: 30, reason: 'Diabetes management',             status: 'no-show'                                                                                                                                                                                                                                  },
    { appointmentId: 'APT-2026-0014', clinicId: CLINIC_ID, patientId: P6, doctorId: D1, appointmentDate: mkDate(-10, 9, 0), duration: 45, reason: 'Cardiac stress test review',      status: 'completed',   checkedInAt: mkDate(-10, 8, 55), completedAt: mkDate(-10, 9, 50), diagnosis: 'Stable CAD',                   treatment: 'Continue Aspirin and Atorvastatin'                                                                                    },
    { appointmentId: 'APT-2026-0015', clinicId: CLINIC_ID, patientId: P9, doctorId: D2, appointmentDate: mkDate(-1, 10, 0), duration: 30, reason: 'Sports injury knee pain',         status: 'completed',   checkedInAt: mkDate(-1, 9, 55), completedAt: mkDate(-1, 10, 30),  diagnosis: 'Grade I knee sprain',           treatment: 'RICE protocol, Ibuprofen 400mg'                                                                                      },
    { appointmentId: 'APT-2026-0016', clinicId: CLINIC_ID, patientId: P10, doctorId: D1, appointmentDate: mkDate(-4, 15, 0), duration: 30, reason: 'Gout flare-up',                  status: 'completed',   checkedInAt: mkDate(-4, 14, 55), completedAt: mkDate(-4, 15, 30), diagnosis: 'Acute gout attack, right big toe', treatment: 'Colchicine 0.5mg, low purine diet'                                                                    },
    // Upcoming appointments
    { appointmentId: 'APT-2026-0017', clinicId: CLINIC_ID, patientId: P1, doctorId: D1, appointmentDate: mkDate(3, 9, 0),  duration: 30, reason: 'Blood pressure monitoring',       status: 'scheduled'   },
    { appointmentId: 'APT-2026-0018', clinicId: CLINIC_ID, patientId: P3, doctorId: D2, appointmentDate: mkDate(5, 11, 0), duration: 30, reason: 'Asthma follow-up',                 status: 'scheduled'   },
    { appointmentId: 'APT-2026-0019', clinicId: CLINIC_ID, patientId: P7, doctorId: D2, appointmentDate: mkDate(7, 14, 0), duration: 30, reason: 'Hypothyroidism check',             status: 'scheduled'   },
    { appointmentId: 'APT-2026-0020', clinicId: CLINIC_ID, patientId: P8, doctorId: D1, appointmentDate: mkDate(10, 10, 0),duration: 45, reason: 'Pulmonary function test follow-up',status: 'scheduled'   },
  ];

  // 30 generated extra appointments
  const pats     = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10];
  const docs     = [D1, D2];
  const statuses = ['scheduled','checked-in','in-progress','completed','cancelled','no-show'];
  const reasons  = [
    'Follow-up checkup','Vaccination','Blood pressure monitoring','Lab results review',
    'Prescription renewal','Skin rash consultation','Headache evaluation','Stomach pain',
    'Annual physical','Fever and cough','Back pain','Eye examination',
    'Joint pain assessment','Allergy testing','Prenatal checkup','Post-surgery follow-up',
    'Ear infection','Chest pain evaluation','Dizziness consultation','Wound dressing',
  ];
  const extraAppointments = [];
  for (let i = 0; i < 30; i++) {
    const daysOffset = -28 + i * 2;
    const d = new Date(today);
    d.setDate(d.getDate() + daysOffset);
    d.setHours(8 + (i % 9), (i % 2) * 30, 0, 0);
    extraAppointments.push({
      appointmentId: `APT-2026-${String(100 + i).padStart(3, '0')}`,
      clinicId: CLINIC_ID,
      patientId: pats[i % pats.length],
      doctorId: docs[i % docs.length],
      appointmentDate: d,
      duration: [15, 30, 45, 60][i % 4],
      reason: reasons[i % reasons.length],
      status: statuses[i % statuses.length],
      notes: i % 4 === 0 ? 'Patient requested early morning slot' : '',
    });
  }

  const allAppointments = [...baseAppointments, ...extraAppointments];
  await Appointment.insertMany(allAppointments);
  console.log(`Inserted ${allAppointments.length} appointments`);

  await disconnect();
}

// ─── 4. clinic-billing ────────────────────────────────────────────────────────

async function reseedBilling() {
  await connect('clinic-billing');
  const Billing = require('./shared/models/Billing');
  await Billing.deleteMany({});
  console.log('Cleared billing');

  const baseBilling = [
    {
      invoiceNumber: 'INV-2026-0001', clinicId: CLINIC_ID, patientId: P1,
      services: [
        { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
        { serviceDescription: 'Blood Pressure Monitoring', quantity: 1, unitPrice: 200, totalPrice: 200 },
      ],
      subtotal: 1000, taxRate: 0, tax: 0, discount: 0, totalAmount: 1000, amountPaid: 1000,
      status: 'paid', paymentMethod: 'cash', paymentDate: new Date('2026-03-29'),
      dueDate: new Date('2026-04-14'), notes: 'Hypertension follow-up',
    },
    {
      invoiceNumber: 'INV-2026-0002', clinicId: CLINIC_ID, patientId: P2,
      services: [
        { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
        { serviceDescription: 'HbA1c Test', quantity: 1, unitPrice: 1500, totalPrice: 1500 },
        { serviceDescription: 'Fasting Blood Sugar', quantity: 1, unitPrice: 350, totalPrice: 350 },
      ],
      subtotal: 2650, taxRate: 0, tax: 0, discount: 150, totalAmount: 2500, amountPaid: 0,
      status: 'pending', dueDate: new Date('2026-04-28'), notes: 'Diabetes check-up with lab tests',
    },
    {
      invoiceNumber: 'INV-2026-0003', clinicId: CLINIC_ID, patientId: P3,
      services: [
        { serviceDescription: 'Consultation - Pediatrics', quantity: 1, unitPrice: 900, totalPrice: 900 },
        { serviceDescription: 'Nebulization', quantity: 1, unitPrice: 500, totalPrice: 500 },
        { serviceDescription: 'Pulmonary Function Test', quantity: 1, unitPrice: 2000, totalPrice: 2000 },
      ],
      subtotal: 3400, taxRate: 0, tax: 0, discount: 0, totalAmount: 3400, amountPaid: 1700,
      status: 'partially-paid', paymentMethod: 'credit-card', paymentDate: new Date('2026-04-05'),
      dueDate: new Date('2026-04-21'), notes: 'Asthma management - partial payment',
    },
    {
      invoiceNumber: 'INV-2026-0004', clinicId: CLINIC_ID, patientId: P5,
      services: [
        { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
        { serviceDescription: 'Complete Blood Count (CBC)', quantity: 1, unitPrice: 450, totalPrice: 450 },
        { serviceDescription: 'Iron Studies Panel', quantity: 1, unitPrice: 1200, totalPrice: 1200 },
      ],
      subtotal: 2450, taxRate: 0, tax: 0, discount: 0, totalAmount: 2450, amountPaid: 2450,
      status: 'paid', paymentMethod: 'bank-transfer', paymentDate: new Date('2026-04-09'),
      dueDate: new Date('2026-04-23'), notes: 'Anemia blood work review',
    },
    {
      invoiceNumber: 'INV-2026-0005', clinicId: CLINIC_ID, patientId: P3,
      services: [
        { serviceDescription: 'Consultation - Pediatrics', quantity: 1, unitPrice: 900, totalPrice: 900 },
        { serviceDescription: 'Migraine Assessment', quantity: 1, unitPrice: 600, totalPrice: 600 },
      ],
      subtotal: 1500, taxRate: 0, tax: 0, discount: 0, totalAmount: 1500, amountPaid: 0,
      status: 'overdue', dueDate: new Date('2026-04-05'), notes: 'Migraine consultation - overdue',
    },
    {
      invoiceNumber: 'INV-2026-0006', clinicId: CLINIC_ID, patientId: P4,
      services: [
        { serviceDescription: 'Annual Physical Examination', quantity: 1, unitPrice: 2500, totalPrice: 2500 },
        { serviceDescription: 'Chest X-Ray', quantity: 1, unitPrice: 1200, totalPrice: 1200 },
        { serviceDescription: 'Urinalysis', quantity: 1, unitPrice: 300, totalPrice: 300 },
        { serviceDescription: 'Complete Blood Count (CBC)', quantity: 1, unitPrice: 450, totalPrice: 450 },
      ],
      subtotal: 4450, taxRate: 0, tax: 0, discount: 450, totalAmount: 4000, amountPaid: 0,
      status: 'pending', dueDate: new Date('2026-04-28'), notes: 'Annual physical - new patient package',
    },
    {
      invoiceNumber: 'INV-2026-0007', clinicId: CLINIC_ID, patientId: P6,
      services: [
        { serviceDescription: 'Consultation - Cardiology', quantity: 1, unitPrice: 1200, totalPrice: 1200 },
        { serviceDescription: 'ECG', quantity: 1, unitPrice: 800, totalPrice: 800 },
        { serviceDescription: 'Cardiac Stress Test', quantity: 1, unitPrice: 3500, totalPrice: 3500 },
      ],
      subtotal: 5500, taxRate: 0, tax: 0, discount: 500, totalAmount: 5000, amountPaid: 5000,
      status: 'paid', paymentMethod: 'credit-card', paymentDate: new Date('2026-04-04'),
      dueDate: new Date('2026-04-14'), notes: 'Cardiac evaluation for CAD patient',
    },
    {
      invoiceNumber: 'INV-2026-0008', clinicId: CLINIC_ID, patientId: P7,
      services: [
        { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
        { serviceDescription: 'Thyroid Function Test (TSH, T3, T4)', quantity: 1, unitPrice: 1800, totalPrice: 1800 },
      ],
      subtotal: 2600, taxRate: 0, tax: 0, discount: 0, totalAmount: 2600, amountPaid: 2600,
      status: 'paid', paymentMethod: 'debit-card', paymentDate: new Date('2026-04-01'),
      dueDate: new Date('2026-04-15'), notes: 'Hypothyroidism monitoring',
    },
    {
      invoiceNumber: 'INV-2026-0009', clinicId: CLINIC_ID, patientId: P10,
      services: [
        { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
        { serviceDescription: 'Uric Acid Test', quantity: 1, unitPrice: 350, totalPrice: 350 },
        { serviceDescription: 'Lipid Panel', quantity: 1, unitPrice: 900, totalPrice: 900 },
      ],
      subtotal: 2050, taxRate: 0, tax: 0, discount: 0, totalAmount: 2050, amountPaid: 0,
      status: 'pending', dueDate: new Date('2026-04-28'), notes: 'Gout and cholesterol management',
    },
    {
      invoiceNumber: 'INV-2026-0010', clinicId: CLINIC_ID, patientId: P9,
      services: [
        { serviceDescription: 'Consultation - General Medicine', quantity: 1, unitPrice: 800, totalPrice: 800 },
        { serviceDescription: 'X-Ray - Right Knee', quantity: 1, unitPrice: 1000, totalPrice: 1000 },
      ],
      subtotal: 1800, taxRate: 0, tax: 0, discount: 0, totalAmount: 1800, amountPaid: 1800,
      status: 'paid', paymentMethod: 'cash', paymentDate: new Date('2026-04-13'),
      dueDate: new Date('2026-04-14'), notes: 'Sports injury - knee pain',
    },
  ];

  // 30 generated invoices
  const patients   = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10];
  const statuses   = ['paid','pending','partially-paid','overdue','cancelled'];
  const methods    = ['cash','credit-card','debit-card','bank-transfer','cheque'];
  const services   = [
    { serviceDescription: 'Consultation Fee',      quantity: 1, unitPrice: 500,  totalPrice: 500  },
    { serviceDescription: 'Laboratory Test',        quantity: 1, unitPrice: 1200, totalPrice: 1200 },
    { serviceDescription: 'X-Ray',                 quantity: 1, unitPrice: 800,  totalPrice: 800  },
    { serviceDescription: 'ECG',                   quantity: 1, unitPrice: 600,  totalPrice: 600  },
    { serviceDescription: 'Ultrasound',             quantity: 1, unitPrice: 1500, totalPrice: 1500 },
    { serviceDescription: 'Blood Chemistry',        quantity: 1, unitPrice: 900,  totalPrice: 900  },
    { serviceDescription: 'Urinalysis',             quantity: 1, unitPrice: 300,  totalPrice: 300  },
    { serviceDescription: 'Complete Blood Count',   quantity: 1, unitPrice: 450,  totalPrice: 450  },
  ];
  const extraBilling = [];
  for (let i = 0; i < 30; i++) {
    const svc    = services[i % services.length];
    const qty    = 1 + (i % 3);
    const total  = svc.unitPrice * qty;
    const status = statuses[i % statuses.length];
    const paid   = status === 'paid' ? total : status === 'partially-paid' ? Math.floor(total / 2) : 0;
    const due    = new Date('2026-04-14');
    due.setDate(due.getDate() - 28 + i * 3);
    const issued = new Date(due);
    issued.setDate(issued.getDate() - 14);
    extraBilling.push({
      invoiceNumber: `INV-2026-${String(100 + i).padStart(3, '0')}`,
      clinicId: CLINIC_ID,
      patientId: patients[i % patients.length],
      services: [{ ...svc, quantity: qty, totalPrice: svc.unitPrice * qty }],
      totalAmount: total, amountPaid: paid,
      paymentMethod: paid > 0 ? methods[i % methods.length] : undefined,
      status, issueDate: issued, dueDate: due,
      notes: i % 5 === 0 ? 'Insurance claim in progress' : '',
    });
  }

  const allBilling = [...baseBilling, ...extraBilling];
  await Billing.insertMany(allBilling);
  console.log(`Inserted ${allBilling.length} invoices`);

  await disconnect();
}

// ─── 5. clinic-medical ────────────────────────────────────────────────────────

async function reseedMedical() {
  await connect('clinic-medical');
  const Prescription  = require('./shared/models/Prescription');
  const LabResult     = require('./shared/models/LabResult');
  const MedicalRecord = require('./shared/models/MedicalRecord');

  await Prescription.deleteMany({});
  await LabResult.deleteMany({});
  await MedicalRecord.deleteMany({});
  console.log('Cleared prescriptions, lab results, medical records');

  // ── Base Prescriptions ────────────────────────────────────────────────────
  const basePrescriptions = [
    {
      prescriptionId: 'RX-2026-0001', clinicId: CLINIC_ID, patientId: P1, doctorId: D1,
      medications: [
        { name: 'Losartan',    dosage: '100mg', frequency: 'Once daily', duration: '30 days', route: 'oral', instructions: 'Take in the morning with food' },
        { name: 'Amlodipine',  dosage: '5mg',   frequency: 'Once daily', duration: '30 days', route: 'oral', instructions: 'Take in the evening' },
      ],
      notes: 'Hypertension management. Monitor BP daily.',
      status: 'active', prescribedDate: new Date('2026-04-14'), expiryDate: new Date('2026-05-14'),
    },
    {
      prescriptionId: 'RX-2026-0002', clinicId: CLINIC_ID, patientId: P2, doctorId: D1,
      medications: [
        { name: 'Metformin',   dosage: '500mg', frequency: 'Twice daily', duration: '90 days', route: 'oral', instructions: 'Take with meals' },
        { name: 'Glimepiride', dosage: '2mg',   frequency: 'Once daily',  duration: '90 days', route: 'oral', instructions: 'Take before breakfast' },
      ],
      notes: 'Diabetes Type 2. Check blood sugar before meals.',
      status: 'active', prescribedDate: new Date('2026-04-14'), expiryDate: new Date('2026-07-14'),
    },
    {
      prescriptionId: 'RX-2026-0003', clinicId: CLINIC_ID, patientId: P3, doctorId: D2,
      medications: [
        { name: 'Salbutamol Inhaler', dosage: '100mcg', frequency: 'As needed', duration: '60 days', route: 'inhalation', instructions: '2 puffs when experiencing shortness of breath' },
        { name: 'Fluticasone Inhaler',dosage: '250mcg', frequency: 'Twice daily',duration: '60 days', route: 'inhalation', instructions: 'Rinse mouth after use' },
      ],
      notes: 'Asthma maintenance. Use rescue inhaler max 4x daily.',
      status: 'active', prescribedDate: new Date('2026-04-14'), expiryDate: new Date('2026-06-14'),
    },
    {
      prescriptionId: 'RX-2026-0004', clinicId: CLINIC_ID, patientId: P5, doctorId: D1,
      medications: [
        { name: 'Ferrous Sulfate', dosage: '325mg', frequency: 'Once daily', duration: '90 days', route: 'oral', instructions: 'Take on empty stomach with vitamin C' },
        { name: 'Folic Acid',      dosage: '1mg',   frequency: 'Once daily', duration: '90 days', route: 'oral', instructions: 'Take with meals' },
      ],
      notes: 'Iron deficiency anemia. Recheck CBC in 4 weeks.',
      status: 'active', prescribedDate: new Date('2026-04-09'), expiryDate: new Date('2026-07-09'),
    },
    {
      prescriptionId: 'RX-2026-0005', clinicId: CLINIC_ID, patientId: P3, doctorId: D2,
      medications: [
        { name: 'Sumatriptan', dosage: '50mg', frequency: 'As needed', duration: '30 days', route: 'oral', instructions: 'Take at onset of migraine. Max 2 doses per 24 hours.' },
      ],
      notes: 'Acute migraine. Avoid triggers.',
      status: 'active', prescribedDate: new Date('2026-04-07'), expiryDate: new Date('2026-05-07'),
    },
    {
      prescriptionId: 'RX-2026-0006', clinicId: CLINIC_ID, patientId: P6, doctorId: D1,
      medications: [
        { name: 'Aspirin',       dosage: '75mg',  frequency: 'Once daily', duration: '180 days', route: 'oral', instructions: 'Take after food' },
        { name: 'Atorvastatin',  dosage: '40mg',  frequency: 'Once daily', duration: '180 days', route: 'oral', instructions: 'Take at bedtime' },
        { name: 'Bisoprolol',    dosage: '5mg',   frequency: 'Once daily', duration: '180 days', route: 'oral', instructions: 'Take in the morning' },
      ],
      notes: 'CAD management. Regular cardiac monitoring.',
      status: 'active', prescribedDate: new Date('2026-04-04'), expiryDate: new Date('2026-10-04'),
    },
    {
      prescriptionId: 'RX-2026-0007', clinicId: CLINIC_ID, patientId: P7, doctorId: D2,
      medications: [
        { name: 'Levothyroxine', dosage: '50mcg', frequency: 'Once daily', duration: '90 days', route: 'oral', instructions: 'Take on empty stomach 30min before breakfast' },
      ],
      notes: 'Hypothyroidism. Recheck TSH in 6 weeks.',
      status: 'active', prescribedDate: new Date('2026-04-01'), expiryDate: new Date('2026-07-01'),
    },
    {
      prescriptionId: 'RX-2026-0008', clinicId: CLINIC_ID, patientId: P8, doctorId: D1,
      medications: [
        { name: 'Tiotropium Inhaler', dosage: '18mcg', frequency: 'Once daily', duration: '90 days', route: 'inhalation', instructions: 'Inhale contents of 1 capsule daily using HandiHaler device' },
        { name: 'Ipratropium Inhaler',dosage: '20mcg', frequency: 'Every 6 hours',duration: '90 days',route: 'inhalation', instructions: '2 puffs 4x daily for COPD maintenance' },
      ],
      notes: 'COPD management. Avoid respiratory irritants.',
      status: 'active', prescribedDate: new Date('2026-04-08'), expiryDate: new Date('2026-07-08'),
    },
    {
      prescriptionId: 'RX-2026-0009', clinicId: CLINIC_ID, patientId: P10, doctorId: D1,
      medications: [
        { name: 'Colchicine',    dosage: '0.5mg', frequency: 'Twice daily', duration: '7 days',  route: 'oral', instructions: 'Take with food' },
        { name: 'Allopurinol',   dosage: '300mg', frequency: 'Once daily',  duration: '90 days', route: 'oral', instructions: 'Take after meals' },
      ],
      notes: 'Acute gout management. Low purine diet advised.',
      status: 'active', prescribedDate: new Date('2026-04-10'), expiryDate: new Date('2026-07-10'),
    },
    {
      prescriptionId: 'RX-2026-0010', clinicId: CLINIC_ID, patientId: P9, doctorId: D2,
      medications: [
        { name: 'Ibuprofen', dosage: '400mg', frequency: 'Three times daily', duration: '5 days', route: 'oral', instructions: 'Take after meals. Do not exceed 3 doses per day.' },
      ],
      notes: 'Grade I knee sprain. RICE protocol.',
      status: 'active', prescribedDate: new Date('2026-04-13'), expiryDate: new Date('2026-05-13'),
    },
  ];

  // ── Base Lab Results ──────────────────────────────────────────────────────
  const baseLabResults = [
    {
      labResultId: 'LAB-2026-0001', clinicId: CLINIC_ID, patientId: P1, doctorId: D1,
      testName: 'Complete Blood Count (CBC)', testCategory: 'blood', testDate: new Date('2026-03-29'),
      results: [
        { parameter: 'Hemoglobin', value: '14.2', unit: 'g/dL',     referenceRange: '12.0-16.0', flag: 'normal' },
        { parameter: 'WBC',        value: '7.5',  unit: 'x10^9/L',  referenceRange: '4.0-11.0',  flag: 'normal' },
        { parameter: 'RBC',        value: '4.8',  unit: 'x10^12/L', referenceRange: '4.0-5.5',   flag: 'normal' },
        { parameter: 'Platelets',  value: '250',  unit: 'x10^9/L',  referenceRange: '150-400',   flag: 'normal' },
      ],
      summary: 'All values within normal limits', status: 'completed',
      notes: 'Routine blood work for hypertension patient',
    },
    {
      labResultId: 'LAB-2026-0002', clinicId: CLINIC_ID, patientId: P2, doctorId: D1,
      testName: 'HbA1c', testCategory: 'blood', testDate: new Date('2026-04-14'),
      results: [{ parameter: 'HbA1c', value: '7.8', unit: '%', referenceRange: '4.0-5.6', flag: 'high' }],
      summary: 'HbA1c elevated - suboptimal glucose control past 3 months',
      status: 'completed', notes: 'Needs medication adjustment',
    },
    {
      labResultId: 'LAB-2026-0003', clinicId: CLINIC_ID, patientId: P2, doctorId: D1,
      testName: 'Fasting Blood Sugar', testCategory: 'blood', testDate: new Date('2026-04-14'),
      results: [{ parameter: 'Fasting Glucose', value: '165', unit: 'mg/dL', referenceRange: '70-100', flag: 'high' }],
      summary: 'Fasting blood sugar elevated', status: 'completed',
      notes: 'Above target range for diabetic patient',
    },
    {
      labResultId: 'LAB-2026-0004', clinicId: CLINIC_ID, patientId: P5, doctorId: D1,
      testName: 'Iron Studies Panel', testCategory: 'blood', testDate: new Date('2026-04-09'),
      results: [
        { parameter: 'Serum Iron',           value: '45',  unit: 'mcg/dL', referenceRange: '60-170',  flag: 'low'  },
        { parameter: 'Ferritin',             value: '12',  unit: 'ng/mL',  referenceRange: '20-200',  flag: 'low'  },
        { parameter: 'TIBC',                 value: '450', unit: 'mcg/dL', referenceRange: '250-370', flag: 'high' },
        { parameter: 'Transferrin Saturation',value: '10', unit: '%',      referenceRange: '20-50',   flag: 'low'  },
      ],
      summary: 'Iron deficiency confirmed', status: 'completed',
      notes: 'Improvement from previous results. Continue iron supplementation.',
    },
    {
      labResultId: 'LAB-2026-0005', clinicId: CLINIC_ID, patientId: P5, doctorId: D1,
      testName: 'Complete Blood Count (CBC)', testCategory: 'blood', testDate: new Date('2026-04-09'),
      results: [
        { parameter: 'Hemoglobin', value: '10.5', unit: 'g/dL',     referenceRange: '12.0-16.0', flag: 'low'    },
        { parameter: 'WBC',        value: '6.2',  unit: 'x10^9/L',  referenceRange: '4.0-11.0',  flag: 'normal' },
        { parameter: 'RBC',        value: '3.8',  unit: 'x10^12/L', referenceRange: '4.0-5.5',   flag: 'low'    },
        { parameter: 'MCV',        value: '72',   unit: 'fL',        referenceRange: '80-100',    flag: 'low'    },
        { parameter: 'Platelets',  value: '310',  unit: 'x10^9/L',  referenceRange: '150-400',   flag: 'normal' },
      ],
      summary: 'Microcytic anemia - Hemoglobin and MCV below normal',
      status: 'completed', notes: 'Hemoglobin improved from 9.8 last month.',
    },
    {
      labResultId: 'LAB-2026-0006', clinicId: CLINIC_ID, patientId: P3, doctorId: D2,
      testName: 'Pulmonary Function Test', testCategory: 'other', testDate: new Date('2026-04-14'),
      results: [
        { parameter: 'FEV1',     value: '78', unit: '% predicted', referenceRange: '80-120', flag: 'low'    },
        { parameter: 'FVC',      value: '85', unit: '% predicted', referenceRange: '80-120', flag: 'normal' },
        { parameter: 'FEV1/FVC', value: '72', unit: '%',           referenceRange: '70-85',  flag: 'normal' },
      ],
      summary: 'Mild obstructive pattern consistent with asthma', status: 'completed',
      notes: 'FEV1 slightly below normal. Continue inhaler therapy.',
    },
    {
      labResultId: 'LAB-2026-0007', clinicId: CLINIC_ID, patientId: P1, doctorId: D1,
      testName: 'Lipid Panel', testCategory: 'blood', testDate: new Date('2026-04-14'),
      results: [
        { parameter: 'Total Cholesterol', value: '220', unit: 'mg/dL', referenceRange: '<200',  flag: 'high'   },
        { parameter: 'LDL',               value: '140', unit: 'mg/dL', referenceRange: '<100',  flag: 'high'   },
        { parameter: 'HDL',               value: '55',  unit: 'mg/dL', referenceRange: '>40',   flag: 'normal' },
        { parameter: 'Triglycerides',     value: '180', unit: 'mg/dL', referenceRange: '<150',  flag: 'high'   },
      ],
      summary: 'Dyslipidemia - elevated total cholesterol, LDL, and triglycerides',
      status: 'pending', notes: 'Consider statin therapy',
    },
    {
      labResultId: 'LAB-2026-0008', clinicId: CLINIC_ID, patientId: P7, doctorId: D2,
      testName: 'Thyroid Function Panel', testCategory: 'blood', testDate: new Date('2026-04-01'),
      results: [
        { parameter: 'TSH', value: '8.5', unit: 'mIU/L', referenceRange: '0.4-4.0', flag: 'high' },
        { parameter: 'Free T4', value: '0.7', unit: 'ng/dL', referenceRange: '0.8-1.8', flag: 'low' },
        { parameter: 'Free T3', value: '2.2', unit: 'pg/mL', referenceRange: '2.3-4.2', flag: 'low' },
      ],
      summary: 'Hypothyroidism confirmed - TSH elevated, T3/T4 below normal range',
      status: 'completed', notes: 'Levothyroxine dose adjustment may be needed',
    },
    {
      labResultId: 'LAB-2026-0009', clinicId: CLINIC_ID, patientId: P10, doctorId: D1,
      testName: 'Uric Acid', testCategory: 'blood', testDate: new Date('2026-04-10'),
      results: [
        { parameter: 'Uric Acid', value: '9.8', unit: 'mg/dL', referenceRange: '3.5-7.2', flag: 'high' },
      ],
      summary: 'Hyperuricemia - uric acid significantly elevated',
      status: 'completed', notes: 'Consistent with acute gout. Low purine diet discussion done.',
    },
  ];

  // ── Base Medical Records ──────────────────────────────────────────────────
  const baseMedicalRecords = [
    {
      recordId: 'MR-2026-0001', clinicId: CLINIC_ID, patientId: P1, doctorId: D1,
      visitDate: new Date('2026-04-14'), chiefComplaint: 'Routine hypertension follow-up',
      symptoms: ['mild headache', 'occasional dizziness'],
      vitalSigns: { bloodPressure: '130/85', heartRate: 78, temperature: 36.8, respiratoryRate: 16, oxygenSaturation: 98, weight: 58, height: 160 },
      diagnosis: [
        { condition: 'Essential Hypertension (controlled)', icdCode: 'I10',   notes: 'BP within acceptable range on current regimen' },
        { condition: 'Dyslipidemia',                        icdCode: 'E78.5', notes: 'Lipid panel ordered; total cholesterol elevated' },
      ],
      treatment: 'Continue Losartan 100mg and Amlodipine 5mg. Dietary modification.',
      notes: 'Patient adherent to medication. No chest pain or palpitations.',
      followUpRequired: true, followUpDate: new Date('2026-05-14'),
    },
    {
      recordId: 'MR-2026-0002', clinicId: CLINIC_ID, patientId: P1, doctorId: D1,
      visitDate: new Date('2026-03-29'), chiefComplaint: 'BP elevated at home readings',
      symptoms: ['persistent headache', 'dizziness on standing'],
      vitalSigns: { bloodPressure: '145/90', heartRate: 82, temperature: 36.7, respiratoryRate: 17, oxygenSaturation: 97, weight: 59, height: 160 },
      diagnosis: [{ condition: 'Essential Hypertension (uncontrolled)', icdCode: 'I10', notes: 'BP above target; dose adjustment required' }],
      treatment: 'Increased Losartan from 50mg to 100mg daily.',
      notes: 'Poor medication compliance in past 2 weeks.',
      followUpRequired: true, followUpDate: new Date('2026-04-14'),
    },
    {
      recordId: 'MR-2026-0003', clinicId: CLINIC_ID, patientId: P2, doctorId: D1,
      visitDate: new Date('2026-04-14'), chiefComplaint: 'Diabetes management - increased thirst and urination',
      symptoms: ['polydipsia', 'polyuria', 'fatigue', 'blurred vision'],
      vitalSigns: { bloodPressure: '118/76', heartRate: 84, temperature: 36.6, respiratoryRate: 18, oxygenSaturation: 99, weight: 78, height: 175 },
      diagnosis: [{ condition: 'Type 2 Diabetes Mellitus (suboptimal control)', icdCode: 'E11.65', notes: 'HbA1c 7.8%, fasting glucose 165 mg/dL' }],
      treatment: 'Increase Metformin to 1000mg twice daily. Add Glimepiride 2mg.',
      notes: 'BMI 25.5. Fundoscopic exam clear.',
      followUpRequired: true, followUpDate: new Date('2026-05-14'),
    },
    {
      recordId: 'MR-2026-0004', clinicId: CLINIC_ID, patientId: P3, doctorId: D2,
      visitDate: new Date('2026-04-07'), chiefComplaint: 'Acute migraine episode with visual aura',
      symptoms: ['severe unilateral headache', 'visual aura', 'photophobia', 'nausea'],
      vitalSigns: { bloodPressure: '125/80', heartRate: 92, temperature: 36.9, respiratoryRate: 18, oxygenSaturation: 98, weight: 62, height: 155 },
      diagnosis: [{ condition: 'Migraine with Aura', icdCode: 'G43.1', notes: 'Third episode this month' }],
      treatment: 'Sumatriptan 50mg orally. Dark quiet room advised.',
      notes: 'Triggers: stress, disrupted sleep, skipped meals.',
      followUpRequired: true, followUpDate: new Date('2026-05-07'),
    },
    {
      recordId: 'MR-2026-0005', clinicId: CLINIC_ID, patientId: P3, doctorId: D2,
      visitDate: new Date('2026-04-14'), chiefComplaint: 'Asthma routine review - nighttime wheezing',
      symptoms: ['nighttime wheezing', 'shortness of breath on exertion', 'dry cough'],
      vitalSigns: { bloodPressure: '112/72', heartRate: 88, temperature: 36.6, respiratoryRate: 20, oxygenSaturation: 96, weight: 62, height: 155 },
      diagnosis: [{ condition: 'Bronchial Asthma (mild persistent)', icdCode: 'J45.30', notes: 'FEV1 78% predicted' }],
      treatment: 'Continue Salbutamol. Add Fluticasone 250mcg inhaler twice daily.',
      notes: 'Improper inhaler technique - coaching provided.',
      followUpRequired: true, followUpDate: new Date('2026-06-14'),
    },
    {
      recordId: 'MR-2026-0006', clinicId: CLINIC_ID, patientId: P4, doctorId: D1,
      visitDate: new Date('2026-04-14'), chiefComplaint: 'Annual physical examination',
      symptoms: [],
      vitalSigns: { bloodPressure: '115/72', heartRate: 70, temperature: 36.6, respiratoryRate: 15, oxygenSaturation: 99, weight: 72, height: 170 },
      diagnosis: [{ condition: 'General Adult Medical Examination', icdCode: 'Z00.00', notes: 'No acute findings.' }],
      treatment: 'No pharmacological treatment. Continue regular exercise.',
      notes: 'BMI 24.9 - healthy range.',
      followUpRequired: false,
    },
    {
      recordId: 'MR-2026-0007', clinicId: CLINIC_ID, patientId: P5, doctorId: D1,
      visitDate: new Date('2026-04-09'), chiefComplaint: 'Anemia follow-up - fatigue persisting',
      symptoms: ['fatigue', 'pallor', 'shortness of breath on exertion', 'brittle nails'],
      vitalSigns: { bloodPressure: '105/68', heartRate: 96, temperature: 36.4, respiratoryRate: 18, oxygenSaturation: 97, weight: 55, height: 163 },
      diagnosis: [{ condition: 'Iron Deficiency Anemia', icdCode: 'D50.9', notes: 'Hgb 10.5 g/dL, ferritin 12 ng/mL - still low' }],
      treatment: 'Continue Ferrous Sulfate 325mg and Folic Acid 1mg.',
      notes: 'Hemoglobin improving from 9.8 to 10.5 g/dL.',
      followUpRequired: true, followUpDate: new Date('2026-05-09'),
    },
    {
      recordId: 'MR-2026-0008', clinicId: CLINIC_ID, patientId: P6, doctorId: D1,
      visitDate: new Date('2026-04-04'), chiefComplaint: 'Cardiac follow-up - exertional chest tightness',
      symptoms: ['chest tightness on exertion', 'mild dyspnea'],
      vitalSigns: { bloodPressure: '135/88', heartRate: 72, temperature: 36.5, respiratoryRate: 16, oxygenSaturation: 97, weight: 80, height: 172 },
      diagnosis: [{ condition: 'Coronary Artery Disease (stable)', icdCode: 'I25.10', notes: 'Stress test shows stable disease' }],
      treatment: 'Continue Aspirin, Atorvastatin, Bisoprolol. Regular cardiac monitoring.',
      notes: 'Patient counselled on cardiac risk factor modification.',
      followUpRequired: true, followUpDate: new Date('2026-07-04'),
    },
    {
      recordId: 'MR-2026-0009', clinicId: CLINIC_ID, patientId: P10, doctorId: D1,
      visitDate: new Date('2026-04-10'), chiefComplaint: 'Gout flare-up - right big toe pain',
      symptoms: ['severe right big toe pain', 'swelling', 'redness', 'warmth'],
      vitalSigns: { bloodPressure: '128/82', heartRate: 80, temperature: 37.2, respiratoryRate: 16, oxygenSaturation: 98, weight: 77, height: 174 },
      diagnosis: [{ condition: 'Acute Gout Attack', icdCode: 'M10.071', notes: 'Uric acid 9.8 mg/dL, classic presentation' }],
      treatment: 'Colchicine 0.5mg twice daily x 7 days. Start Allopurinol 300mg for long-term prevention.',
      notes: 'Dietary counselling: avoid red meat, seafood, alcohol, sweetened beverages.',
      followUpRequired: true, followUpDate: new Date('2026-05-10'),
    },
    {
      recordId: 'MR-2026-0010', clinicId: CLINIC_ID, patientId: P9, doctorId: D2,
      visitDate: new Date('2026-04-13'), chiefComplaint: 'Knee pain after basketball game',
      symptoms: ['right knee pain', 'mild swelling', 'difficulty walking'],
      vitalSigns: { bloodPressure: '110/70', heartRate: 78, temperature: 36.6, respiratoryRate: 15, oxygenSaturation: 99, weight: 50, height: 161 },
      diagnosis: [{ condition: 'Grade I Knee Sprain', icdCode: 'S83.001A', notes: 'No rupture on exam. X-ray negative for fracture.' }],
      treatment: 'RICE protocol. Ibuprofen 400mg 3x daily x 5 days. Knee brace for support.',
      notes: 'Advised to rest from sports activities for 2 weeks.',
      followUpRequired: true, followUpDate: new Date('2026-04-27'),
    },
  ];

  // ── Generated Prescriptions ───────────────────────────────────────────────
  const rxStatuses = ['active','completed','cancelled','expired'];
  const medications = [
    { name: 'Amoxicillin',  dosage: '500mg', frequency: '3x/day',        duration: '7 days',  route: 'oral', instructions: 'Take after meals' },
    { name: 'Losartan',     dosage: '50mg',  frequency: '1x/day',         duration: '30 days', route: 'oral', instructions: 'Take in the morning' },
    { name: 'Metformin',    dosage: '500mg', frequency: '2x/day',         duration: '30 days', route: 'oral', instructions: 'Take with meals' },
    { name: 'Omeprazole',   dosage: '20mg',  frequency: '1x/day',         duration: '14 days', route: 'oral', instructions: 'Take before breakfast' },
    { name: 'Cetirizine',   dosage: '10mg',  frequency: '1x/day',         duration: '7 days',  route: 'oral', instructions: 'Take at bedtime' },
    { name: 'Paracetamol',  dosage: '500mg', frequency: 'Every 6 hours',  duration: '5 days',  route: 'oral', instructions: 'As needed for pain/fever' },
    { name: 'Ibuprofen',    dosage: '400mg', frequency: '3x/day',         duration: '5 days',  route: 'oral', instructions: 'Take after meals' },
    { name: 'Salbutamol',   dosage: '2mg',   frequency: 'Every 8 hours',  duration: '7 days',  route: 'oral', instructions: 'For wheezing' },
  ];
  const pats  = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10];
  const docs  = [D1, D2];
  const extraPrescriptions = [];
  for (let i = 0; i < 20; i++) {
    const d = new Date('2026-04-14');
    d.setDate(d.getDate() - 60 + i * 3);
    const exp = new Date(d);
    exp.setDate(exp.getDate() + 30);
    extraPrescriptions.push({
      prescriptionId: `RX-2026-${String(100 + i).padStart(3, '0')}`,
      clinicId: CLINIC_ID,
      patientId: pats[i % pats.length],
      doctorId: docs[i % docs.length],
      medications: [medications[i % medications.length]],
      notes: i % 4 === 0 ? 'Patient allergic to sulfa; avoid cross-reaction' : '',
      status: rxStatuses[i % rxStatuses.length],
      prescribedDate: d, expiryDate: exp,
    });
  }

  // ── Generated Lab Results ─────────────────────────────────────────────────
  const labStatuses = ['pending','completed','in-progress','cancelled'];
  const tests = [
    { name: 'Complete Blood Count', category: 'blood',  params: [{ parameter: 'WBC',              value: '6.5', unit: '10^9/L',   referenceRange: '4.5-11.0', flag: 'normal' }] },
    { name: 'Urinalysis',           category: 'urine',  params: [{ parameter: 'pH',               value: '6.0', unit: '',         referenceRange: '4.5-8.0',  flag: 'normal' }] },
    { name: 'Blood Chemistry',      category: 'blood',  params: [{ parameter: 'Glucose',          value: '105', unit: 'mg/dL',    referenceRange: '70-100',   flag: 'high'   }] },
    { name: 'Lipid Profile',        category: 'blood',  params: [{ parameter: 'Total Cholesterol',value: '210', unit: 'mg/dL',    referenceRange: '<200',     flag: 'high'   }] },
    { name: 'Thyroid Function',     category: 'blood',  params: [{ parameter: 'TSH',              value: '2.5', unit: 'mIU/L',    referenceRange: '0.5-5.0',  flag: 'normal' }] },
    { name: 'Liver Function',       category: 'blood',  params: [{ parameter: 'ALT',              value: '35',  unit: 'U/L',      referenceRange: '7-56',     flag: 'normal' }] },
    { name: 'Kidney Function',      category: 'blood',  params: [{ parameter: 'Creatinine',       value: '1.1', unit: 'mg/dL',    referenceRange: '0.7-1.3',  flag: 'normal' }] },
    { name: 'HbA1c',                category: 'blood',  params: [{ parameter: 'HbA1c',            value: '6.8', unit: '%',        referenceRange: '<5.7',     flag: 'high'   }] },
  ];
  const extraLabResults = [];
  for (let i = 0; i < 20; i++) {
    const d = new Date('2026-04-14');
    d.setDate(d.getDate() - 60 + i * 3);
    const t = tests[i % tests.length];
    extraLabResults.push({
      labResultId: `LAB-2026-${String(100 + i).padStart(3, '0')}`,
      clinicId: CLINIC_ID,
      patientId: pats[i % pats.length],
      doctorId: docs[i % docs.length],
      testName: t.name, testCategory: t.category, testDate: d,
      results: t.params,
      summary: `${t.name} results`,
      status: labStatuses[i % labStatuses.length],
      notes: i % 5 === 0 ? 'Requires follow-up test' : '',
    });
  }

  await Prescription.insertMany([...basePrescriptions, ...extraPrescriptions]);
  await LabResult.insertMany([...baseLabResults, ...extraLabResults]);
  await MedicalRecord.insertMany(baseMedicalRecords);
  console.log(`Inserted ${basePrescriptions.length + extraPrescriptions.length} prescriptions`);
  console.log(`Inserted ${baseLabResults.length + extraLabResults.length} lab results`);
  console.log(`Inserted ${baseMedicalRecords.length} medical records`);

  await disconnect();
}

// ─── 6. clinic-inventory ─────────────────────────────────────────────────────

async function reseedInventory() {
  await connect('clinic-inventory');
  const InventoryItem = require('./shared/models/InventoryItem');
  await InventoryItem.deleteMany({});
  console.log('Cleared inventory');

  const baseItems = [
    { clinicId: CLINIC_ID, itemId: 'ITEM-MED-001', name: 'Losartan 100mg',              category: 'medication',  description: 'Angiotensin II receptor blocker for hypertension',    sku: 'MED-LOS100',  quantity: 500,  unit: 'tablets',  minStockLevel: 100, maxStockLevel: 2000, unitPrice: 12,   supplier: 'Mercury Drug Corp',       expiryDate: new Date('2027-06-30'), location: 'Shelf A-1', lastRestocked: new Date('2026-04-01') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-MED-002', name: 'Metformin 500mg',              category: 'medication',  description: 'Oral antidiabetic medication',                         sku: 'MED-MET500',  quantity: 350,  unit: 'tablets',  minStockLevel: 100, maxStockLevel: 1500, unitPrice: 8,    supplier: 'Mercury Drug Corp',       expiryDate: new Date('2027-09-15'), location: 'Shelf A-2', lastRestocked: new Date('2026-03-20') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-MED-003', name: 'Salbutamol Inhaler 100mcg',    category: 'medication',  description: 'Bronchodilator inhaler for asthma',                    sku: 'MED-SAL100',  quantity: 45,   unit: 'pcs',      minStockLevel: 20,  maxStockLevel: 200,  unitPrice: 350,  supplier: 'GlaxoSmithKline PH',     expiryDate: new Date('2027-03-01'), location: 'Shelf A-3', lastRestocked: new Date('2026-02-15') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-MED-004', name: 'Ferrous Sulfate 325mg',        category: 'medication',  description: 'Iron supplement for anemia',                           sku: 'MED-FER325',  quantity: 800,  unit: 'tablets',  minStockLevel: 200, maxStockLevel: 2000, unitPrice: 5,    supplier: 'Unilab Inc',              expiryDate: new Date('2028-01-31'), location: 'Shelf A-4', lastRestocked: new Date('2026-04-05') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-MED-005', name: 'Sumatriptan 50mg',             category: 'medication',  description: 'Antimigraine medication',                              sku: 'MED-SUM50',   quantity: 8,    unit: 'tablets',  minStockLevel: 20,  maxStockLevel: 200,  unitPrice: 85,   supplier: 'Pfizer PH',               expiryDate: new Date('2027-05-15'), location: 'Shelf A-5', lastRestocked: new Date('2026-01-10'), notes: 'LOW STOCK - reorder needed' },
    { clinicId: CLINIC_ID, itemId: 'ITEM-MED-006', name: 'Atorvastatin 40mg',            category: 'medication',  description: 'Statin for hypercholesterolemia',                      sku: 'MED-ATO40',   quantity: 300,  unit: 'tablets',  minStockLevel: 100, maxStockLevel: 1000, unitPrice: 18,   supplier: 'Mercury Drug Corp',       expiryDate: new Date('2027-11-30'), location: 'Shelf A-6', lastRestocked: new Date('2026-03-15') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-MED-007', name: 'Levothyroxine 50mcg',          category: 'medication',  description: 'Thyroid hormone replacement',                          sku: 'MED-LEV50',   quantity: 180,  unit: 'tablets',  minStockLevel: 60,  maxStockLevel: 600,  unitPrice: 25,   supplier: 'Unilab Inc',              expiryDate: new Date('2027-08-31'), location: 'Shelf A-7', lastRestocked: new Date('2026-03-10') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-MED-008', name: 'Allopurinol 300mg',            category: 'medication',  description: 'Uric acid lowering agent for gout',                   sku: 'MED-ALL300',  quantity: 240,  unit: 'tablets',  minStockLevel: 60,  maxStockLevel: 600,  unitPrice: 10,   supplier: 'Mercury Drug Corp',       expiryDate: new Date('2027-12-31'), location: 'Shelf A-8', lastRestocked: new Date('2026-04-10') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-SUP-001', name: 'Disposable Surgical Gloves M', category: 'supply',      description: 'Latex-free nitrile exam gloves, medium',               sku: 'SUP-GLV-M',   quantity: 2000, unit: 'pcs',      minStockLevel: 500, maxStockLevel: 5000, unitPrice: 6,    supplier: 'Medical Depot PH',        location: 'Storage Room B-1',                                     lastRestocked: new Date('2026-04-08') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-SUP-002', name: 'Syringes 5mL',                 category: 'supply',      description: 'Disposable syringes with needle, 5mL',                sku: 'SUP-SYR5',    quantity: 300,  unit: 'pcs',      minStockLevel: 100, maxStockLevel: 1000, unitPrice: 15,   supplier: 'Medical Depot PH',        location: 'Storage Room B-2',                                     lastRestocked: new Date('2026-03-25') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-SUP-003', name: 'Alcohol Swabs',                category: 'consumable',  description: '70% isopropyl alcohol prep pads',                     sku: 'SUP-ALC-SW',  quantity: 5000, unit: 'pcs',      minStockLevel: 1000,maxStockLevel: 10000,unitPrice: 2,    supplier: 'Medical Depot PH',        location: 'Storage Room B-3',                                     lastRestocked: new Date('2026-04-01') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-EQP-001', name: 'Digital Blood Pressure Monitor',category: 'equipment',  description: 'Omron automatic upper arm BP monitor',                sku: 'EQP-BPM-01',  quantity: 5,    unit: 'pcs',      minStockLevel: 2,   maxStockLevel: 10,   unitPrice: 3500, supplier: 'Omron Healthcare PH',     location: 'Exam Room 1',                                          lastRestocked: new Date('2025-12-01') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-EQP-002', name: 'Pulse Oximeter',               category: 'equipment',  description: 'Fingertip pulse oximeter with display',               sku: 'EQP-POX-01',  quantity: 8,    unit: 'pcs',      minStockLevel: 3,   maxStockLevel: 15,   unitPrice: 1200, supplier: 'Medical Depot PH',        location: 'Exam Room 1',                                          lastRestocked: new Date('2026-01-15') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-EQP-003', name: 'Nebulizer Machine',            category: 'equipment',  description: 'Compressor nebulizer for respiratory treatment',        sku: 'EQP-NEB-01',  quantity: 3,    unit: 'pcs',      minStockLevel: 2,   maxStockLevel: 5,    unitPrice: 4500, supplier: 'Omron Healthcare PH',     location: 'Treatment Room',                                       lastRestocked: new Date('2025-11-20') },
    { clinicId: CLINIC_ID, itemId: 'ITEM-SUP-004', name: 'Face Masks (Surgical)',        category: 'consumable',  description: '3-ply disposable surgical face masks',                sku: 'SUP-MSK-3P',  quantity: 3000, unit: 'pcs',      minStockLevel: 500, maxStockLevel: 10000,unitPrice: 3,    supplier: 'Medical Depot PH',        location: 'Storage Room B-4',                                     lastRestocked: new Date('2026-04-10') },
  ];

  const extraItemDefs = [
    { name: 'Vitamin B Complex',       sku: 'VBC-001', unitPrice: 85,   category: 'medication'  },
    { name: 'Cough Syrup',             sku: 'CSY-001', unitPrice: 120,  category: 'medication'  },
    { name: 'Antibiotic Ointment',     sku: 'ABO-001', unitPrice: 95,   category: 'medication'  },
    { name: 'Eye Drops',               sku: 'EYD-001', unitPrice: 180,  category: 'medication'  },
    { name: 'Insulin Pen',             sku: 'INP-001', unitPrice: 1200, category: 'medication'  },
    { name: 'Sterile Gauze Pads',      sku: 'SGP-001', unitPrice: 45,   category: 'supply'      },
    { name: 'Medical Tape',            sku: 'MTP-001', unitPrice: 35,   category: 'supply'      },
    { name: 'Cotton Balls',            sku: 'CTB-001', unitPrice: 25,   category: 'supply'      },
    { name: 'Tongue Depressors',       sku: 'TDP-001', unitPrice: 15,   category: 'supply'      },
    { name: 'Elastic Bandage',         sku: 'ELB-001', unitPrice: 55,   category: 'supply'      },
    { name: 'Weighing Scale (Digital)',sku: 'WSC-001', unitPrice: 1800, category: 'equipment'   },
    { name: 'Examination Light',       sku: 'EXL-001', unitPrice: 4200, category: 'equipment'   },
    { name: 'Stethoscope',             sku: 'STH-001', unitPrice: 2500, category: 'equipment'   },
    { name: 'Thermometer (Digital)',   sku: 'THM-001', unitPrice: 600,  category: 'equipment'   },
    { name: 'Wheelchair',              sku: 'WCH-001', unitPrice: 8500, category: 'equipment'   },
    { name: 'Disposable Cups',         sku: 'DPC-001', unitPrice: 8,    category: 'consumable'  },
    { name: 'Hand Sanitizer 500mL',    sku: 'HSN-001', unitPrice: 150,  category: 'consumable'  },
    { name: 'Paper Towels',            sku: 'PWT-001', unitPrice: 65,   category: 'consumable'  },
    { name: 'Exam Table Paper Roll',   sku: 'ETP-001', unitPrice: 180,  category: 'consumable'  },
    { name: 'Sharps Container 5L',     sku: 'SPC-001', unitPrice: 350,  category: 'consumable'  },
    { name: 'Thermometer Covers',      sku: 'THC-001', unitPrice: 40,   category: 'consumable'  },
    { name: 'IV Catheter 18G',         sku: 'IVC-001', unitPrice: 75,   category: 'supply'      },
    { name: 'Anti-inflammatory Gel',   sku: 'AIG-001', unitPrice: 220,  category: 'medication'  },
    { name: 'Pregnancy Test Kit',      sku: 'PTK-001', unitPrice: 95,   category: 'supply'      },
    { name: 'Blood Glucose Strips',    sku: 'BGS-001', unitPrice: 450,  category: 'supply'      },
  ];
  const suppliers = ['MedSupply PH','PharmaCorp','GlobalMed','HealthFirst','MediPharma'];
  const units     = ['pcs','boxes','bottles','packs','rolls','pairs','sets','vials'];
  const extraItems = extraItemDefs.map((item, i) => {
    const exp = new Date('2026-04-14');
    exp.setMonth(exp.getMonth() + 3 + i);
    const restocked = new Date('2026-04-14');
    restocked.setDate(restocked.getDate() - (i * 5 + 10));
    const qty      = 5 + (i * 7) % 200;
    const minStock = 10 + (i % 20);
    return {
      clinicId: CLINIC_ID,
      itemId: `INV-2026-${String(100 + i).padStart(3, '0')}`,
      name: item.name, category: item.category,
      description: `${item.name} for clinic use`,
      sku: item.sku, quantity: qty, unit: units[i % units.length],
      minStockLevel: minStock, maxStockLevel: minStock * 10,
      unitPrice: item.unitPrice, supplier: suppliers[i % suppliers.length],
      expiryDate: item.category === 'equipment' ? null : exp,
      location: `Storage ${String.fromCharCode(65 + (i % 5))}-${(i % 10) + 1}`,
      isActive: true, lastRestocked: restocked,
      notes: qty <= minStock ? 'Low stock - reorder needed' : '',
    };
  });

  const allItems = [...baseItems, ...extraItems];
  await InventoryItem.insertMany(allItems);
  console.log(`Inserted ${allItems.length} inventory items`);

  await disconnect();
}

// ─── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║        Full Clinic Demo Data Reseed                  ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  try {
    await reseedAuth();
    await reseedPatients();
    await reseedAppointments();
    await reseedBilling();
    await reseedMedical();
    await reseedInventory();
    console.log('\n╔══════════════════════════════════════════════════════╗');
    console.log('║  Reseed complete!                                    ║');
    console.log('║                                                      ║');
    console.log('║  Staff Accounts:                                     ║');
    console.log('║  superadmin       / superadmin123  (super-admin)     ║');
    console.log('║  adminuser        / admin123       (admin)           ║');
    console.log('║  mariasantos      / doctor123      (doctor)          ║');
    console.log('║  juanreyes        / doctor123      (doctor)          ║');
    console.log('║  nurseuser        / nurse123       (nurse)           ║');
    console.log('║  receptionistuser / receptionist123 (receptionist)   ║');
    console.log('║                                                      ║');
    console.log('║  Patient Accounts (all password: patient123):        ║');
    console.log('║  mariacruz  juandelacruz  anagarcia  pedroramirez    ║');
    console.log('║  sofiamendoza  robertoaquino  carmelatorres          ║');
    console.log('║  eduardosantos  marisolreyes  benjaminlim            ║');
    console.log('╚══════════════════════════════════════════════════════╝');
  } catch (err) {
    console.error('Reseed failed:', err);
    process.exit(1);
  }
  process.exit(0);
}

main();
