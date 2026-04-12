const XLSX = require('xlsx');

const wb = XLSX.utils.book_new();

// ── helpers ────────────────────────────────────────────────────────────────
const Y = '✅';
const N = '❌';
const YS = '✅ (self)';
const YO = '✅ (own)';

// ── Sheet builder ──────────────────────────────────────────────────────────
function addSheet(name, headers, rows) {
  const data = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Column widths
  ws['!cols'] = headers.map((h, i) => ({
    wch: i === 0 ? 30 : 16
  }));

  // Freeze header row
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };

  XLSX.utils.book_append_sheet(wb, ws, name);
}

// ── 1. Overview (summary per resource) ────────────────────────────────────
addSheet('Overview', ['Resource', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Patients',         'Full CRUD',      'Read',            'Read',                'Create/Read/Update', 'Read/Update (self)'],
  ['Appointments',     'Full CRUD',      'Read/Update (own)','Read',               'Create/Read/Update/Delete', 'Create/Read (self)'],
  ['Billing',          'Full CRUD',      'No access',       'No access',           'Create/Read/Update', 'Read (self)'],
  ['Medical Records',  'Full CRUD',      'Create/Read/Update','Read',              'No access',          'Read (self)'],
  ['Prescriptions',    'Full CRUD',      'Create/Read/Update','Read',              'Read',               'Read (self)'],
  ['Lab Results',      'Full CRUD',      'Create/Read/Update','Create/Read/Update','No access',          'Read (self)'],
  ['Schedules',        'Full CRUD',      'Full CRUD (own)', 'Read',               'Read',               'Read'],
  ['Inventory',        'Full CRUD',      'No access',       'Read/Update/Restock', 'Read',               'No access'],
  ['Audit Logs',       'Read only',      'No access',       'No access',           'No access',          'No access'],
  ['Analytics',        'Full access',    'No access',       'No access',           'No access',          'No access'],
  ['Notifications',    'Full access',    'Read/Update (own)','Read/Update (own)',  'Read/Update (own)',  'Read (own)'],
  ['User Management',  'Full CRUD',      'No access',       'No access',           'No access',          'No access'],
]);

// ── 2. Patients ────────────────────────────────────────────────────────────
addSheet('Patients', ['Action', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Create',              Y,  N,  N,  Y,  N],
  ['Read All',            Y,  Y,  Y,  Y,  N],
  ['Read Own Profile',    Y,  Y,  Y,  Y,  YS],
  ['Update',              Y,  N,  N,  Y,  YS],
  ['Delete / Deactivate', Y,  N,  N,  N,  N],
  ['Restore',             Y,  N,  N,  N,  N],
]);

// ── 3. Appointments ────────────────────────────────────────────────────────
addSheet('Appointments', ['Action', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Create',           Y,   N,   N,   Y,   YS],
  ['Read All',         Y,   YO,  Y,   Y,   N],
  ['Read Own',         Y,   Y,   Y,   Y,   YS],
  ['Update / Reschedule', Y, Y,  N,   Y,   N],
  ['Update Status',    Y,   Y,   N,   Y,   N],
  ['Delete',           Y,   N,   N,   Y,   N],
]);

// ── 4. Billing ─────────────────────────────────────────────────────────────
addSheet('Billing', ['Action', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Create Invoice',    Y,  N,  N,  Y,  N],
  ['Read All',          Y,  N,  N,  Y,  N],
  ['Read Own Bills',    Y,  N,  N,  Y,  YS],
  ['Update',            Y,  N,  N,  Y,  N],
  ['Record Payment',    Y,  N,  N,  Y,  N],
  ['Delete',            Y,  N,  N,  N,  N],
]);

// ── 5. Medical Records ─────────────────────────────────────────────────────
addSheet('Medical Records', ['Action', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Create',       Y,  Y,  N,  N,  N],
  ['Read All',     Y,  Y,  Y,  N,  N],
  ['Read Own',     Y,  Y,  Y,  N,  YS],
  ['Update',       Y,  Y,  N,  N,  N],
  ['Delete',       Y,  N,  N,  N,  N],
]);

// ── 6. Prescriptions ───────────────────────────────────────────────────────
addSheet('Prescriptions', ['Action', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Create',       Y,  Y,  N,  N,  N],
  ['Read All',     Y,  Y,  Y,  Y,  N],
  ['Read Own',     Y,  Y,  Y,  Y,  YS],
  ['Update',       Y,  Y,  N,  N,  N],
  ['Delete',       Y,  N,  N,  N,  N],
]);

// ── 7. Lab Results ─────────────────────────────────────────────────────────
addSheet('Lab Results', ['Action', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Create',       Y,  Y,  Y,  N,  N],
  ['Read All',     Y,  Y,  Y,  N,  N],
  ['Read Own',     Y,  Y,  Y,  N,  YS],
  ['Update',       Y,  Y,  Y,  N,  N],
  ['Delete',       Y,  N,  N,  N,  N],
]);

// ── 8. Schedules ───────────────────────────────────────────────────────────
addSheet('Schedules', ['Action', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Create',  Y,  YO,  N,  N,  N],
  ['Read',    Y,  Y,   Y,  Y,  Y],
  ['Update',  Y,  YO,  N,  N,  N],
  ['Delete',  Y,  YO,  N,  N,  N],
]);

// ── 9. Inventory ───────────────────────────────────────────────────────────
addSheet('Inventory', ['Action', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['Create',   Y,  N,  N,  N,  N],
  ['Read',     Y,  N,  Y,  Y,  N],
  ['Update',   Y,  N,  Y,  N,  N],
  ['Restock',  Y,  N,  Y,  N,  N],
  ['Delete',   Y,  N,  N,  N,  N],
]);

// ── 10. System ─────────────────────────────────────────────────────────────
addSheet('System', ['Feature', 'Admin', 'Doctor', 'Nurse', 'Receptionist', 'Patient'], [
  ['View Audit Logs',      Y,  N,  N,  N,  N],
  ['View Analytics',       Y,  N,  N,  N,  N],
  ['Create Users',         Y,  N,  N,  N,  N],
  ['Manage Users',         Y,  N,  N,  N,  N],
  ['View All Notifications', Y, Y, Y,  Y,  N],
  ['View Own Notifications', Y, Y, Y,  Y,  YS],
]);

// ── 11. Seed Accounts ──────────────────────────────────────────────────────
addSheet('Seed Accounts', ['Role', 'Email', 'Password'], [
  ['Admin',        'admin@clinic.com',        'admin123'],
  ['Doctor',       'doctor@clinic.com',       'doctor123'],
  ['Nurse',        'nurse@clinic.com',        'nurse123'],
  ['Receptionist', 'receptionist@clinic.com', 'receptionist123'],
  ['Patient',      'patient@clinic.com',      'patient123'],
  ['Patient',      'maria.cruz@email.com',    'patient123'],
  ['Patient',      'juan.delacruz@email.com', 'patient123'],
  ['Patient',      'ana.garcia@email.com',    'patient123'],
  ['Patient',      'pedro.ramirez@email.com', 'patient123'],
  ['Patient',      'sofia.mendoza@email.com', 'patient123'],
]);

// ── Write file ─────────────────────────────────────────────────────────────
const outPath = '../../clinic-app-access-matrix.xlsx';
XLSX.writeFile(wb, outPath);
console.log('Generated: ' + require('path').resolve(outPath));
