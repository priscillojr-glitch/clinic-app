const mongoose = require('mongoose');
const Appointment = require('./shared/models/Appointment');

const D1 = new mongoose.Types.ObjectId('aaa000000000000000000001'); // Dr. Santos
const D2 = new mongoose.Types.ObjectId('aaa000000000000000000002'); // Dr. Reyes
const P1 = new mongoose.Types.ObjectId('bbb000000000000000000001'); // Maria Cruz
const P2 = new mongoose.Types.ObjectId('bbb000000000000000000002'); // Juan Dela Cruz
const P3 = new mongoose.Types.ObjectId('bbb000000000000000000003'); // Ana Garcia
const P4 = new mongoose.Types.ObjectId('bbb000000000000000000004'); // Pedro Ramirez
const P5 = new mongoose.Types.ObjectId('bbb000000000000000000005'); // Sofia Mendoza

// Today is April 12, 2026
const today = new Date('2026-04-12');

function makeDate(daysOffset, hour, minute) {
  const d = new Date(today);
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
}

const appointments = [
  // Today's appointments
  {
    appointmentId: 'APT-2026-0001',
    patientId: P1,
    doctorId: D1,
    appointmentDate: makeDate(0, 9, 0),
    duration: 30,
    reason: 'Hypertension follow-up',
    status: 'completed',
    checkedInAt: makeDate(0, 8, 45),
    completedAt: makeDate(0, 9, 25),
    symptoms: ['headache', 'dizziness'],
    diagnosis: 'Controlled hypertension, BP 130/85',
    treatment: 'Continue current medication, lifestyle modifications',
    followUpRequired: true,
    followUpDate: makeDate(30, 9, 0)
  },
  {
    appointmentId: 'APT-2026-0002',
    patientId: P2,
    doctorId: D1,
    appointmentDate: makeDate(0, 10, 0),
    duration: 30,
    reason: 'Diabetes check-up',
    status: 'in-progress',
    checkedInAt: makeDate(0, 9, 50),
    symptoms: ['frequent urination', 'fatigue'],
    notes: 'Fasting blood sugar test ordered'
  },
  {
    appointmentId: 'APT-2026-0003',
    patientId: P3,
    doctorId: D2,
    appointmentDate: makeDate(0, 10, 30),
    duration: 30,
    reason: 'Asthma management',
    status: 'checked-in',
    checkedInAt: makeDate(0, 10, 15),
    symptoms: ['wheezing', 'shortness of breath']
  },
  {
    appointmentId: 'APT-2026-0004',
    patientId: P4,
    doctorId: D1,
    appointmentDate: makeDate(0, 14, 0),
    duration: 30,
    reason: 'Annual physical exam',
    status: 'scheduled',
    notes: 'First visit, new patient'
  },
  {
    appointmentId: 'APT-2026-0005',
    patientId: P5,
    doctorId: D2,
    appointmentDate: makeDate(0, 15, 0),
    duration: 30,
    reason: 'Anemia follow-up',
    status: 'scheduled',
    symptoms: ['fatigue', 'pale skin']
  },

  // Past appointments
  {
    appointmentId: 'APT-2026-0006',
    patientId: P1,
    doctorId: D1,
    appointmentDate: makeDate(-14, 9, 0),
    duration: 30,
    reason: 'Hypertension check-up',
    status: 'completed',
    checkedInAt: makeDate(-14, 8, 50),
    completedAt: makeDate(-14, 9, 28),
    diagnosis: 'Blood pressure slightly elevated, adjust dosage',
    treatment: 'Increased Losartan to 100mg daily'
  },
  {
    appointmentId: 'APT-2026-0007',
    patientId: P3,
    doctorId: D2,
    appointmentDate: makeDate(-7, 11, 0),
    duration: 30,
    reason: 'Migraine episode',
    status: 'completed',
    checkedInAt: makeDate(-7, 10, 55),
    completedAt: makeDate(-7, 11, 30),
    diagnosis: 'Acute migraine with aura',
    treatment: 'Prescribed Sumatriptan, advised rest'
  },
  {
    appointmentId: 'APT-2026-0008',
    patientId: P5,
    doctorId: D1,
    appointmentDate: makeDate(-3, 14, 0),
    duration: 30,
    reason: 'Anemia blood work review',
    status: 'completed',
    checkedInAt: makeDate(-3, 13, 55),
    completedAt: makeDate(-3, 14, 25),
    diagnosis: 'Iron deficiency anemia improving',
    treatment: 'Continue iron supplements, recheck in 2 weeks'
  },

  // Cancelled / no-show
  {
    appointmentId: 'APT-2026-0009',
    patientId: P4,
    doctorId: D2,
    appointmentDate: makeDate(-5, 10, 0),
    duration: 30,
    reason: 'General consultation',
    status: 'cancelled',
    notes: 'Patient called to cancel'
  },
  {
    appointmentId: 'APT-2026-0010',
    patientId: P2,
    doctorId: D2,
    appointmentDate: makeDate(-2, 15, 0),
    duration: 30,
    reason: 'Diabetes management',
    status: 'no-show'
  },

  // Future appointments
  {
    appointmentId: 'APT-2026-0011',
    patientId: P1,
    doctorId: D1,
    appointmentDate: makeDate(3, 9, 0),
    duration: 30,
    reason: 'Blood pressure monitoring',
    status: 'scheduled'
  },
  {
    appointmentId: 'APT-2026-0012',
    patientId: P3,
    doctorId: D2,
    appointmentDate: makeDate(5, 11, 0),
    duration: 30,
    reason: 'Asthma follow-up',
    status: 'scheduled'
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-appointments');

  for (const a of appointments) {
    const exists = await Appointment.findOne({ appointmentId: a.appointmentId });
    if (exists) { console.log('Already exists: ' + a.appointmentId); continue; }
    await Appointment.create(a);
    console.log('Created: ' + a.appointmentId + ' (' + a.status + ')');
  }

  console.log('Appointment seeding complete');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
