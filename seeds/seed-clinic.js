/**
 * seed-clinic.js
 * Creates a demo clinic and links all existing seed users to it.
 * Run: node seeds/seed-clinic.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const path = require('path');

// Resolve shared models relative to this script
const Clinic = require('./shared/models/Clinic');
const User = require('./shared/models/User');

const CLINIC_ID = new mongoose.Types.ObjectId('ccc000000000000000000001');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-auth';
  await mongoose.connect(uri);
  console.log('Connected to:', uri);

  // 1. Create demo clinic
  let clinic = await Clinic.findById(CLINIC_ID);
  if (!clinic) {
    clinic = new Clinic({
      _id: CLINIC_ID,
      name: 'Demo Clinic',
      email: 'demo@clinic.com',
      phone: '+63 2 8123 4567',
      address: '1 Health Avenue',
      city: 'Quezon City',
      state: 'Metro Manila',
      zipCode: '1100',
      specializations: ['General Medicine', 'Pediatrics'],
      isActive: true,
    });
    await clinic.save();
    console.log('Created demo clinic:', clinic.clinicId);
  } else {
    console.log('Demo clinic already exists:', clinic.clinicId);
  }

  // 2. Add clinic membership to all existing users
  const users = await User.find({ 'clinics.0': { $exists: false } }); // users with no clinic yet
  let updated = 0;

  for (const user of users) {
    if (user.role === 'super-admin') continue; // super-admin is global, no clinic

    const role = user.role; // keep their existing role
    user.clinics = [{ clinicId: CLINIC_ID, role, isActive: true, joinedAt: new Date() }];
    await user.save();
    console.log(`Linked ${user.email} (${role}) → demo clinic`);
    updated++;
  }

  console.log(`\nDone. Clinic ID: ${CLINIC_ID}`);
  console.log(`Updated ${updated} users.\n`);
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
