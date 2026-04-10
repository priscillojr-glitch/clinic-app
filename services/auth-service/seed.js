require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./shared/models/User');

const users = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@clinic.com',
    password: 'admin123',
    phone: '555-0001',
    role: 'admin',
  },
  {
    firstName: 'Doctor',
    lastName: 'Smith',
    email: 'doctor@clinic.com',
    password: 'doctor123',
    phone: '555-0002',
    role: 'doctor',
    specialization: 'General Practice',
    licenseNumber: 'DL-001',
  },
  {
    firstName: 'Nurse',
    lastName: 'Johnson',
    email: 'nurse@clinic.com',
    password: 'nurse123',
    phone: '555-0003',
    role: 'nurse',
  },
  {
    firstName: 'Receptionist',
    lastName: 'Brown',
    email: 'receptionist@clinic.com',
    password: 'receptionist123',
    phone: '555-0004',
    role: 'receptionist',
  },
  {
    firstName: 'Patient',
    lastName: 'Doe',
    email: 'patient@clinic.com',
    password: 'patient123',
    phone: '555-0005',
    role: 'patient',
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if users already exist
    const existingUsers = await User.find({});
    if (existingUsers.length > 0) {
      console.log(`Database already has ${existingUsers.length} users. Skipping seed.`);
      process.exit(0);
    }

    // Hash passwords and insert
    const createdUsers = [];
    for (const user of users) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(user.password, salt);
      const userWithHashedPassword = { ...user, password: hashedPassword };
      createdUsers.push(userWithHashedPassword);
    }

    await User.insertMany(createdUsers);
    console.log(`Successfully seeded ${createdUsers.length} users`);
    
    console.log('\nDefault Credentials:');
    users.forEach((user) => {
      console.log(`  ${user.email} / ${user.password} (${user.role})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
