const express = require('express');
const InventoryItem = require('../../shared/models/InventoryItem');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all inventory items
router.get('/', auth, authorize('admin', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    const query = {};
    if (category) query.category = category;
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$minStockLevel'] };
    }
    const items = await InventoryItem.find(query).sort({ name: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single item
router.get('/:id', auth, authorize('admin', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create inventory item
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const item = new InventoryItem({
      itemId: `ITEM-${Date.now()}`,
      ...req.body,
    });
    await item.save();
    res.status(201).json({ message: 'Item created successfully', item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update inventory item
router.put('/:id', auth, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const item = await InventoryItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Restock item
router.post('/:id/restock', auth, authorize('admin', 'nurse'), async (req, res) => {
  try {
    const { quantity } = req.body;
    const item = await InventoryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    item.quantity += quantity;
    item.lastRestocked = new Date();
    await item.save();
    res.json({ message: 'Item restocked successfully', item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete inventory item
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const item = await InventoryItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
