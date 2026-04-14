require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const hash = await bcrypt.hash('superadmin123', 10);
  await mongoose.connection.db.collection('users').updateOne(
    { loginId: 'superadmin' },
    { $set: { password: hash } }
  );
  console.log('Password reset to: superadmin123');
  process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });
