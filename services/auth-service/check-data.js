const mongoose = require('mongoose');
const Patient = require('./shared/models/Patient');

async function main() {
  await mongoose.connect('mongodb://mongodb:27017/clinic-patients');
  const total = await Patient.countDocuments({});
  const withClinic = await Patient.countDocuments({ clinicId: { $exists: true, $ne: null } });
  const sample = await Patient.findOne({}, { clinicId: 1, patientId: 1, firstName: 1 });
  console.log('Total patients:', total);
  console.log('With clinicId:', withClinic);
  console.log('Sample:', JSON.stringify(sample));
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
