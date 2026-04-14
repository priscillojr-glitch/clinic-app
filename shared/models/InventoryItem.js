const mongoose = require('mongoose');

const inventoryItemSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', index: true },
  itemId: { type: String, unique: true },
  name: { type: String, required: true },
  category: {
    type: String,
    enum: ['medication', 'supply', 'equipment', 'consumable'],
    required: true
  },
  description: String,
  sku: String,
  quantity: { type: Number, required: true, default: 0 },
  unit: { type: String, default: 'pcs' },
  minStockLevel: { type: Number, default: 10 },
  maxStockLevel: { type: Number, default: 1000 },
  unitPrice: { type: Number, default: 0 },
  supplier: String,
  expiryDate: Date,
  location: String,
  isActive: { type: Boolean, default: true },
  lastRestocked: Date,
  notes: String
}, { timestamps: true });

inventoryItemSchema.pre('save', function(next) {
  if (!this.itemId) {
    this.itemId = 'ITEM-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('InventoryItem', inventoryItemSchema);
