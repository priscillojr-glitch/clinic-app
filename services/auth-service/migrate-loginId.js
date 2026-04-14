// Migration script to assign unique loginId to all users
// Usage: node migrate-loginId.js (from the auth-service directory)

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./shared/models/User');

async function generateLoginId(firstName, lastName, existingIds) {
  let base = (firstName + lastName).replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  if (!base) base = 'user';
  let loginId = base;
  let counter = 1;
  while (existingIds.has(loginId)) {
    loginId = base + counter;
    counter++;
  }
  existingIds.add(loginId);
  return loginId;
}

async function migrate() {
  await mongoose.connect(process.env.MONGODB_URI);
  const users = await User.find({});
  const existingIds = new Set(
    (await User.find({}, 'loginId')).map(u => u.loginId).filter(Boolean)
  );
  for (const user of users) {
    if (!user.loginId) {
      user.loginId = await generateLoginId(user.firstName, user.lastName, existingIds);
      await user.save();
      console.log(`Assigned loginId '${user.loginId}' to ${user.email}`);
    }
  }
  console.log('Migration complete.');
  process.exit(0);
}

migrate().catch(err => { console.error(err); process.exit(1); });
