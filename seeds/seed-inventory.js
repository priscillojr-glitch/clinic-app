const mongoose = require('mongoose');
const InventoryItem = require('./shared/models/InventoryItem');

const items = [
  // Medications
  {
    itemId: 'ITEM-MED-001',
    name: 'Losartan 100mg',
    category: 'medication',
    description: 'Angiotensin II receptor blocker for hypertension',
    sku: 'MED-LOS100',
    quantity: 500,
    unit: 'tablets',
    minStockLevel: 100,
    maxStockLevel: 2000,
    unitPrice: 12,
    supplier: 'Mercury Drug Corp',
    expiryDate: new Date('2027-06-30'),
    location: 'Shelf A-1',
    lastRestocked: new Date('2026-04-01')
  },
  {
    itemId: 'ITEM-MED-002',
    name: 'Metformin 500mg',
    category: 'medication',
    description: 'Oral antidiabetic medication',
    sku: 'MED-MET500',
    quantity: 350,
    unit: 'tablets',
    minStockLevel: 100,
    maxStockLevel: 1500,
    unitPrice: 8,
    supplier: 'Mercury Drug Corp',
    expiryDate: new Date('2027-09-15'),
    location: 'Shelf A-2',
    lastRestocked: new Date('2026-03-20')
  },
  {
    itemId: 'ITEM-MED-003',
    name: 'Salbutamol Inhaler 100mcg',
    category: 'medication',
    description: 'Bronchodilator inhaler for asthma',
    sku: 'MED-SAL100',
    quantity: 45,
    unit: 'pcs',
    minStockLevel: 20,
    maxStockLevel: 200,
    unitPrice: 350,
    supplier: 'GlaxoSmithKline PH',
    expiryDate: new Date('2027-03-01'),
    location: 'Shelf A-3',
    lastRestocked: new Date('2026-02-15')
  },
  {
    itemId: 'ITEM-MED-004',
    name: 'Ferrous Sulfate 325mg',
    category: 'medication',
    description: 'Iron supplement for anemia',
    sku: 'MED-FER325',
    quantity: 800,
    unit: 'tablets',
    minStockLevel: 200,
    maxStockLevel: 2000,
    unitPrice: 5,
    supplier: 'Unilab Inc',
    expiryDate: new Date('2028-01-31'),
    location: 'Shelf A-4',
    lastRestocked: new Date('2026-04-05')
  },
  {
    itemId: 'ITEM-MED-005',
    name: 'Sumatriptan 50mg',
    category: 'medication',
    description: 'Antimigraine medication',
    sku: 'MED-SUM50',
    quantity: 8,
    unit: 'tablets',
    minStockLevel: 20,
    maxStockLevel: 200,
    unitPrice: 85,
    supplier: 'Pfizer PH',
    expiryDate: new Date('2027-05-15'),
    location: 'Shelf A-5',
    lastRestocked: new Date('2026-01-10'),
    notes: 'LOW STOCK - reorder needed'
  },

  // Supplies
  {
    itemId: 'ITEM-SUP-001',
    name: 'Disposable Surgical Gloves (M)',
    category: 'supply',
    description: 'Latex-free nitrile exam gloves, medium',
    sku: 'SUP-GLV-M',
    quantity: 2000,
    unit: 'pcs',
    minStockLevel: 500,
    maxStockLevel: 5000,
    unitPrice: 6,
    supplier: 'Medical Depot PH',
    location: 'Storage Room B-1',
    lastRestocked: new Date('2026-04-08')
  },
  {
    itemId: 'ITEM-SUP-002',
    name: 'Syringes 5mL',
    category: 'supply',
    description: 'Disposable syringes with needle, 5mL',
    sku: 'SUP-SYR5',
    quantity: 300,
    unit: 'pcs',
    minStockLevel: 100,
    maxStockLevel: 1000,
    unitPrice: 15,
    supplier: 'Medical Depot PH',
    location: 'Storage Room B-2',
    lastRestocked: new Date('2026-03-25')
  },
  {
    itemId: 'ITEM-SUP-003',
    name: 'Alcohol Swabs',
    category: 'consumable',
    description: '70% isopropyl alcohol prep pads',
    sku: 'SUP-ALC-SW',
    quantity: 5000,
    unit: 'pcs',
    minStockLevel: 1000,
    maxStockLevel: 10000,
    unitPrice: 2,
    supplier: 'Medical Depot PH',
    location: 'Storage Room B-3',
    lastRestocked: new Date('2026-04-01')
  },

  // Equipment
  {
    itemId: 'ITEM-EQP-001',
    name: 'Digital Blood Pressure Monitor',
    category: 'equipment',
    description: 'Omron automatic upper arm BP monitor',
    sku: 'EQP-BPM-01',
    quantity: 5,
    unit: 'pcs',
    minStockLevel: 2,
    maxStockLevel: 10,
    unitPrice: 3500,
    supplier: 'Omron Healthcare PH',
    location: 'Exam Room 1',
    lastRestocked: new Date('2025-12-01')
  },
  {
    itemId: 'ITEM-EQP-002',
    name: 'Pulse Oximeter',
    category: 'equipment',
    description: 'Fingertip pulse oximeter with display',
    sku: 'EQP-POX-01',
    quantity: 8,
    unit: 'pcs',
    minStockLevel: 3,
    maxStockLevel: 15,
    unitPrice: 1200,
    supplier: 'Medical Depot PH',
    location: 'Exam Room 1',
    lastRestocked: new Date('2026-01-15')
  },
  {
    itemId: 'ITEM-EQP-003',
    name: 'Nebulizer Machine',
    category: 'equipment',
    description: 'Compressor nebulizer for respiratory treatment',
    sku: 'EQP-NEB-01',
    quantity: 3,
    unit: 'pcs',
    minStockLevel: 2,
    maxStockLevel: 5,
    unitPrice: 4500,
    supplier: 'Omron Healthcare PH',
    location: 'Treatment Room',
    lastRestocked: new Date('2025-11-20')
  },
  {
    itemId: 'ITEM-SUP-004',
    name: 'Face Masks (Surgical)',
    category: 'consumable',
    description: '3-ply disposable surgical face masks',
    sku: 'SUP-MSK-3P',
    quantity: 3000,
    unit: 'pcs',
    minStockLevel: 500,
    maxStockLevel: 10000,
    unitPrice: 3,
    supplier: 'Medical Depot PH',
    location: 'Storage Room B-4',
    lastRestocked: new Date('2026-04-10')
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongodb:27017/clinic-inventory');

  for (const item of items) {
    const exists = await InventoryItem.findOne({ itemId: item.itemId });
    if (exists) { console.log('Already exists: ' + item.itemId); continue; }
    await InventoryItem.create(item);
    console.log('Created: ' + item.itemId + ' - ' + item.name + ' (qty: ' + item.quantity + ')');
  }

  console.log('Inventory seeding complete');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
