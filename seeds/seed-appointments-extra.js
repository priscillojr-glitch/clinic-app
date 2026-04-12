const mongoose = require('mongoose');
const Appointment = require('./shared/models/Appointment');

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
const statuses = ['scheduled','checked-in','in-progress','completed','cancelled','no-show'];
const reasons = ['Follow-up checkup','Vaccination','Blood pressure monitoring','Lab results review',
  'Prescription renewal','Skin rash consultation','Headache evaluation','Stomach pain',
  'Annual physical','Fever and cough','Back pain','Eye examination','Dental referral',
  'Joint pain assessment','Allergy testing','Prenatal checkup','Post-surgery follow-up',
  'Ear infection','Chest pain evaluation','Dizziness consultation'];

const today = new Date('2026-04-12');

const appointments = [];
for (let i = 0; i < 35; i++) {
  const daysOffset = -30 + i * 2;
  const d = new Date(today);
  d.setDate(d.getDate() + daysOffset);
  d.setHours(8 + (i % 9), (i % 2) * 30, 0, 0);

  appointments.push({
    appointmentId: `APT-2026-${String(100 + i).padStart(3, '0')}`,
    patientId: patients[i % patients.length],
    doctorId: doctors[i % doctors.length],
    appointmentDate: d,
    duration: [15, 30, 45, 60][i % 4],
    reason: reasons[i % reasons.length],
    status: statuses[i % statuses.length],
    notes: i % 3 === 0 ? 'Patient requested early morning slot' : '',
  });
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-appointments');
  for (const a of appointments) {
    const exists = await Appointment.findOne({ appointmentId: a.appointmentId });
    if (exists) { console.log('Already exists: ' + a.appointmentId); continue; }
    await Appointment.create(a);
    console.log('Created: ' + a.appointmentId + ' (' + a.status + ')');
  }
  console.log('Extra appointment seeding complete (' + appointments.length + ' appointments)');
  process.exit(0);
}
seed().catch(e => { console.error(e); process.exit(1); });
