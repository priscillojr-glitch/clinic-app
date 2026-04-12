const mongoose = require('mongoose');
const User = require('./shared/models/User');

const DOCTOR1_ID = new mongoose.Types.ObjectId('aaa000000000000000000001');
const DOCTOR2_ID = new mongoose.Types.ObjectId('aaa000000000000000000002');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-auth');

  const doctors = [
    {
      _id: DOCTOR1_ID,
      firstName: 'Maria',
      lastName: 'Santos',
      email: 'maria.santos@clinic.com',
      password: 'doctor123',
      phone: '+63 917 123 4567',
      role: 'doctor',
      specialization: 'General Medicine',
      licenseNumber: 'PRC-0012345',
      gender: 'female',
      isActive: true
    },
    {
      _id: DOCTOR2_ID,
      firstName: 'Juan',
      lastName: 'Reyes',
      email: 'juan.reyes@clinic.com',
      password: 'doctor123',
      phone: '+63 918 987 6543',
      role: 'doctor',
      specialization: 'Pediatrics',
      licenseNumber: 'PRC-0054321',
      gender: 'male',
      isActive: true
    }
  ];

  for (const doc of doctors) {
    const exists = await User.findOne({ email: doc.email });
    if (exists) { console.log('Already exists: ' + doc.email); continue; }
    await new User(doc).save();
    console.log('Created doctor: ' + doc.email + ' (ID: ' + doc._id + ')');
  }

  console.log('Doctor seeding complete');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
