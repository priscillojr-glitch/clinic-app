const mongoose = require('mongoose');
const InventoryItem = require('./shared/models/InventoryItem');

const categories = ['medication','supply','equipment','consumable'];
const units = ['pcs','boxes','bottles','packs','rolls','pairs','sets','vials'];
const suppliers = ['MedSupply PH','PharmaCorp','GlobalMed','HealthFirst','MediPharma'];

const extraItems = [
  { name: 'Vitamin B Complex', sku: 'VBC-001', unitPrice: 85, category: 'medication' },
  { name: 'Cough Syrup', sku: 'CSY-001', unitPrice: 120, category: 'medication' },
  { name: 'Antibiotic Ointment', sku: 'ABO-001', unitPrice: 95, category: 'medication' },
  { name: 'Eye Drops', sku: 'EYD-001', unitPrice: 180, category: 'medication' },
  { name: 'Insulin Pen', sku: 'INP-001', unitPrice: 1200, category: 'medication' },
  { name: 'Sterile Gauze Pads', sku: 'SGP-001', unitPrice: 45, category: 'supply' },
  { name: 'Medical Tape', sku: 'MTP-001', unitPrice: 35, category: 'supply' },
  { name: 'Cotton Balls', sku: 'CTB-001', unitPrice: 25, category: 'supply' },
  { name: 'Tongue Depressors', sku: 'TDP-001', unitPrice: 15, category: 'supply' },
  { name: 'Elastic Bandage', sku: 'ELB-001', unitPrice: 55, category: 'supply' },
  { name: 'Pulse Oximeter', sku: 'POX-001', unitPrice: 2500, category: 'equipment' },
  { name: 'Nebulizer Machine', sku: 'NBZ-001', unitPrice: 3500, category: 'equipment' },
  { name: 'Weighing Scale', sku: 'WSC-001', unitPrice: 1800, category: 'equipment' },
  { name: 'Examination Light', sku: 'EXL-001', unitPrice: 4200, category: 'equipment' },
  { name: 'Suction Machine', sku: 'SCM-001', unitPrice: 8500, category: 'equipment' },
  { name: 'Disposable Cups', sku: 'DPC-001', unitPrice: 8, category: 'consumable' },
  { name: 'Hand Sanitizer', sku: 'HSN-001', unitPrice: 150, category: 'consumable' },
  { name: 'Paper Towels', sku: 'PWT-001', unitPrice: 65, category: 'consumable' },
  { name: 'Exam Table Paper', sku: 'ETP-001', unitPrice: 180, category: 'consumable' },
  { name: 'Sharps Container', sku: 'SPC-001', unitPrice: 350, category: 'consumable' },
  { name: 'Thermometer Covers', sku: 'THC-001', unitPrice: 40, category: 'consumable' },
  { name: 'Alcohol Swabs', sku: 'ASW-001', unitPrice: 30, category: 'supply' },
  { name: 'IV Catheter', sku: 'IVC-001', unitPrice: 75, category: 'supply' },
  { name: 'Anti-inflammatory Gel', sku: 'AIG-001', unitPrice: 220, category: 'medication' },
  { name: 'Pregnancy Test Kit', sku: 'PTK-001', unitPrice: 95, category: 'supply' },
];

const items = extraItems.map((item, i) => {
  const expiry = new Date('2026-04-12');
  expiry.setMonth(expiry.getMonth() + 3 + i);
  const lastRestock = new Date('2026-04-12');
  lastRestock.setDate(lastRestock.getDate() - (i * 5 + 10));
  const qty = 5 + (i * 7) % 200;
  const minStock = 10 + (i % 20);
  return {
    itemId: `INV-2026-${String(100 + i).padStart(3, '0')}`,
    name: item.name,
    category: item.category,
    description: `${item.name} for clinic use`,
    sku: item.sku,
    quantity: qty,
    unit: units[i % units.length],
    minStockLevel: minStock,
    maxStockLevel: minStock * 10,
    unitPrice: item.unitPrice,
    supplier: suppliers[i % suppliers.length],
    expiryDate: item.category === 'equipment' ? null : expiry,
    location: `Storage ${String.fromCharCode(65 + (i % 5))}-${(i % 10) + 1}`,
    isActive: true,
    lastRestocked: lastRestock,
    notes: qty <= minStock ? 'Low stock - reorder needed' : '',
  };
});

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-inventory');
  for (const item of items) {
    const exists = await InventoryItem.findOne({ itemId: item.itemId });
    if (exists) { console.log('Already exists: ' + item.itemId); continue; }
    await InventoryItem.create(item);
    console.log('Created: ' + item.itemId + ' - ' + item.name);
  }
  console.log('Extra inventory seeding complete (' + items.length + ' items)');
  process.exit(0);
}
seed().catch(e => { console.error(e); process.exit(1); });
