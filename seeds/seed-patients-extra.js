const mongoose = require('./shared/models/Patient').mongoose || require('mongoose');
const Patient = require('./shared/models/Patient');

const firstNames = ['Carlo','Liza','Ramon','Jasmine','Miguel','Angela','Rafael','Camille','Diego','Patricia',
  'Enrique','Bianca','Gabriel','Denise','Lorenzo','Faith','Marco','Samantha','Andres','Nicole',
  'Kevin','Hannah','Christian','Vanessa','Joshua'];
const lastNames = ['Santos','Reyes','Bautista','Villanueva','Flores','Torres','Lopez','Gonzales','Castro','Rivera',
  'Aquino','Soriano','Navarro','Pascual','Salazar','Ramos','Dizon','Aguilar','Perez','Mercado',
  'Tan','Lim','Sy','Chua','Ong'];
const genders = ['male','female','male','female','male','female','male','female','male','female',
  'male','female','male','female','male','female','male','female','male','female',
  'male','female','male','female','male'];
const bloodTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const cities = ['Quezon City','Makati','Taguig','Pasig','Mandaluyong','Pasay','Parañaque','Las Piñas','Muntinlupa','Caloocan'];
const insurers = ['PhilHealth','Maxicare','Intellicare','MediCard','Cocolife'];

const patients = firstNames.map((fn, i) => ({
  patientId: `PAT-2026-${String(100 + i).padStart(3, '0')}`,
  firstName: fn,
  lastName: lastNames[i],
  email: `${fn.toLowerCase()}.${lastNames[i].toLowerCase()}@email.com`,
  phone: `+63 9${String(10 + i).padStart(2, '0')} ${String(100 + i * 3).padStart(3, '0')} ${String(4000 + i * 7).padStart(4, '0')}`,
  dateOfBirth: new Date(1970 + (i * 2), i % 12, (i % 28) + 1),
  gender: genders[i],
  address: `${100 + i * 10} ${['Rizal','Mabini','Bonifacio','Aguinaldo','Luna','Del Pilar','Quezon','Osmena','Roxas','Laurel'][i % 10]} St`,
  city: cities[i % cities.length],
  state: 'Metro Manila',
  zipCode: String(1100 + (i * 50)),
  bloodType: bloodTypes[i % bloodTypes.length],
  height: 150 + (i % 30),
  weight: 50 + (i % 40),
  allergies: i % 3 === 0 ? ['Penicillin'] : i % 5 === 0 ? ['Aspirin', 'Sulfa drugs'] : [],
  medicalHistory: i % 4 === 0 ? [{ condition: 'Hypertension', diagnosisDate: new Date(2020, 0, 1), status: 'ongoing' }] : [],
  emergencyContact: { name: `Emergency Contact ${i + 1}`, relationship: 'Relative', phone: `+63 920 ${String(100 + i).padStart(3, '0')} 0000` },
  insuranceProvider: insurers[i % insurers.length],
  insurancePolicyNumber: `INS-${String(500 + i).padStart(6, '0')}`
}));

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-patients');
  for (const p of patients) {
    const exists = await Patient.findOne({ patientId: p.patientId });
    if (exists) { console.log('Already exists: ' + p.patientId); continue; }
    await Patient.create(p);
    console.log('Created: ' + p.firstName + ' ' + p.lastName + ' (' + p.patientId + ')');
  }
  console.log('Extra patient seeding complete (' + patients.length + ' patients)');
  process.exit(0);
}
seed().catch(e => { console.error(e); process.exit(1); });
