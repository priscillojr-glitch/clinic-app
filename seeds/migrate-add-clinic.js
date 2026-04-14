/**
 * migrate-add-clinic.js
 * Backfills clinicId = demo clinic ObjectId on all existing documents
 * that do not yet have a clinicId set.
 *
 * Run AFTER seed-clinic.js:
 *   node seeds/migrate-add-clinic.js
 *
 * Safe to re-run — uses $exists: false filter so already-migrated docs are skipped.
 */
require('dotenv').config();
const mongoose = require('mongoose');

const DEMO_CLINIC_ID = new mongoose.Types.ObjectId('ccc000000000000000000001');

// ── DB connections ────────────────────────────────────────────────────────────
const MONGO_BASE = process.env.MONGO_BASE || 'mongodb://mongodb:27017';

const databases = {
  patients:     `${MONGO_BASE}/clinic-patients`,
  appointments: `${MONGO_BASE}/clinic-appointments`,
  billing:      `${MONGO_BASE}/clinic-billing`,
  medical:      `${MONGO_BASE}/clinic-medical`,
  inventory:    `${MONGO_BASE}/clinic-inventory`,
};

async function migrateCollection(connection, collectionName) {
  const collection = connection.collection(collectionName);
  const result = await collection.updateMany(
    { clinicId: { $exists: false } },
    { $set: { clinicId: DEMO_CLINIC_ID } }
  );
  console.log(`  ${collectionName}: ${result.modifiedCount} documents updated`);
}

async function run() {
  console.log('Starting migration — backfilling clinicId on all collections...\n');
  console.log('Demo Clinic ID:', DEMO_CLINIC_ID.toString());
  console.log();

  for (const [dbName, uri] of Object.entries(databases)) {
    const conn = await mongoose.createConnection(uri).asPromise();
    console.log(`Database: ${dbName}`);
    const collections = await conn.db.listCollections().toArray();
    for (const col of collections) {
      await migrateCollection(conn.db, col.name);
    }
    await conn.close();
    console.log();
  }

  console.log('Migration complete.');
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });
