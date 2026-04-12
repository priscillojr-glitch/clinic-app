import React, { useState, useEffect } from 'react';
import { inventoryService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Package, Plus, Search, X, AlertTriangle, RefreshCw, Edit2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { CURRENCY_SYMBOL } from '../config/locale';
import Pagination from '../components/Pagination';

interface InventoryItem {
  _id: string; itemId: string; name: string; category: string; description: string;
  sku: string; quantity: number; unit: string; minStockLevel: number; maxStockLevel: number;
  unitPrice: number; supplier: string; expiryDate: string; location: string;
  isActive: boolean; lastRestocked: string; notes: string;
}

const InventoryPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [categoryFilter, setCategoryFilter] = useState('');
  useEffect(() => { setCurrentPage(1); }, [search, categoryFilter]);
  const [showModal, setShowModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [restockItem, setRestockItem] = useState<InventoryItem | null>(null);
  const [restockQty, setRestockQty] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const emptyForm = {
    name: '', category: 'medication', description: '', sku: '', quantity: '0',
    unit: 'pcs', minStockLevel: '10', maxStockLevel: '1000', unitPrice: '0',
    supplier: '', expiryDate: '', location: '', notes: '',
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try { const res = await inventoryService.getAll(); setItems(res.data); } catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form, quantity: Number(form.quantity), minStockLevel: Number(form.minStockLevel),
      maxStockLevel: Number(form.maxStockLevel), unitPrice: Number(form.unitPrice),
      expiryDate: form.expiryDate || undefined,
    };
    try {
      if (editingId) { await inventoryService.update(editingId, payload); }
      else { await inventoryService.create(payload); }
      setShowModal(false); fetchData();
    } catch { }
  };

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (restockItem && restockQty) {
      try { await inventoryService.restock(restockItem._id, Number(restockQty)); setShowRestockModal(false); setRestockQty(''); fetchData(); } catch { }
    }
  };

  const categoryColors: Record<string, string> = {
    medication: 'bg-blue-100 text-blue-800', supply: 'bg-green-100 text-green-800',
    equipment: 'bg-purple-100 text-purple-800', consumable: 'bg-orange-100 text-orange-800',
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon: React.FC<{ field: string }> = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="opacity-30" />;
    return sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  const filtered = items.filter(item => {
    const s = search.toLowerCase();
    const matchSearch = item.name?.toLowerCase().includes(s) || item.itemId?.toLowerCase().includes(s) || item.sku?.toLowerCase().includes(s);
    const matchCategory = !categoryFilter || item.category === categoryFilter;
    return matchSearch && matchCategory;
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortField === 'quantity' || sortField === 'minStockLevel' || sortField === 'unitPrice') return (((a as any)[sortField] || 0) - ((b as any)[sortField] || 0)) * dir;
    if (sortField === 'expiryDate') return (new Date(a.expiryDate || 0).getTime() - new Date(b.expiryDate || 0).getTime()) * dir;
    const valA = (a as any)[sortField] || '';
    const valB = (b as any)[sortField] || '';
    return String(valA).localeCompare(String(valB)) * dir;
  });

  const lowStockItems = items.filter(i => i.quantity <= i.minStockLevel);
  const canManage = user?.role === 'admin';
  const canRestock = user?.role === 'admin' || user?.role === 'nurse';

  if (loading) return <div className="p-8 text-center">Loading inventory...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Package />Inventory</h1>
        {canManage && (
          <button onClick={() => { setForm(emptyForm); setEditingId(null); setShowModal(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <Plus size={20} />Add Item
          </button>
        )}
      </div>

      {lowStockItems.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 flex items-center gap-2">
          <AlertTriangle className="text-yellow-600" size={20} />
          <span className="text-yellow-800 font-medium">{lowStockItems.length} item(s) below minimum stock level:</span>
          <span className="text-yellow-700">{lowStockItems.map(i => i.name).join(', ')}</span>
        </div>
      )}

      <div className="flex gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
          <input type="text" placeholder="Search inventory..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 pr-4 py-2 border rounded-lg w-full" />
        </div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="border rounded-lg p-2">
          <option value="">All Categories</option>
          <option value="medication">Medication</option><option value="supply">Supply</option>
          <option value="equipment">Equipment</option><option value="consumable">Consumable</option>
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50"><tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('name')}><span className="inline-flex items-center gap-1">Item <SortIcon field="name" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('category')}><span className="inline-flex items-center gap-1">Category <SortIcon field="category" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('sku')}><span className="inline-flex items-center gap-1">SKU <SortIcon field="sku" /></span></th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('quantity')}><span className="inline-flex items-center gap-1 justify-end">Qty <SortIcon field="quantity" /></span></th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('minStockLevel')}><span className="inline-flex items-center gap-1 justify-end">Min <SortIcon field="minStockLevel" /></span></th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('unitPrice')}><span className="inline-flex items-center gap-1 justify-end">Price <SortIcon field="unitPrice" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('supplier')}><span className="inline-flex items-center gap-1">Supplier <SortIcon field="supplier" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('expiryDate')}><span className="inline-flex items-center gap-1">Expiry <SortIcon field="expiryDate" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).map(item => (
              <tr key={item._id} className={`border-t hover:bg-gray-50 ${item.quantity <= item.minStockLevel ? 'bg-red-50' : ''}`}>
                <td className="px-4 py-3">
                  <div className="font-medium text-sm">{item.name}</div>
                  <div className="text-xs text-gray-500">{item.itemId}</div>
                </td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${categoryColors[item.category] || ''}`}>{item.category}</span></td>
                <td className="px-4 py-3 text-sm font-mono">{item.sku || '-'}</td>
                <td className={`px-4 py-3 text-sm text-right font-medium ${item.quantity <= item.minStockLevel ? 'text-red-600' : ''}`}>
                  {item.quantity} {item.unit}
                </td>
                <td className="px-4 py-3 text-sm text-right">{item.minStockLevel}</td>
                <td className="px-4 py-3 text-sm text-right">{CURRENCY_SYMBOL}{item.unitPrice?.toFixed(2)}</td>
                <td className="px-4 py-3 text-sm">{item.supplier || '-'}</td>
                <td className="px-4 py-3 text-sm">{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : '-'}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                  {canRestock && (
                    <button onClick={() => { setRestockItem(item); setShowRestockModal(true); }}
                      className="inline-flex items-center gap-1 bg-green-100 text-green-700 hover:bg-green-200 px-2 py-1 rounded text-xs" title="Restock">
                      <RefreshCw size={14} /> Restock
                    </button>
                  )}
                  {canManage && <button onClick={() => {
                    setEditingId(item._id);
                    setForm({
                      name: item.name, category: item.category, description: item.description || '',
                      sku: item.sku || '', quantity: String(item.quantity), unit: item.unit,
                      minStockLevel: String(item.minStockLevel), maxStockLevel: String(item.maxStockLevel),
                      unitPrice: String(item.unitPrice), supplier: item.supplier || '',
                      expiryDate: item.expiryDate?.slice(0, 10) || '', location: item.location || '', notes: item.notes || '',
                    });
                    setShowModal(true);
                  }} className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 hover:bg-blue-200 px-2 py-1 rounded text-xs"><Edit2 size={14} /> Edit</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setCurrentPage(1); }}
        />
        {filtered.length === 0 && <p className="text-center text-gray-500 py-8">No inventory items found.</p>}
      </div>

      {/* Restock Modal */}
      {showRestockModal && restockItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Restock: {restockItem.name}</h2>
            <p className="text-sm text-gray-500 mb-4">Current: {restockItem.quantity} {restockItem.unit}</p>
            <form onSubmit={handleRestock}>
              <input type="number" min="1" required placeholder="Quantity to add" value={restockQty} onChange={e => setRestockQty(e.target.value)} className="w-full border rounded-lg p-2 mb-4" />
              <div className="flex gap-3">
                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">Restock</button>
                <button type="button" onClick={() => setShowRestockModal(false)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingId ? 'Edit' : 'Add'} Item</h2>
              <button onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category *</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full border rounded-lg p-2">
                    <option value="medication">Medication</option><option value="supply">Supply</option>
                    <option value="equipment">Equipment</option><option value="consumable">Consumable</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">SKU</label>
                  <input value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Unit</label>
                  <input value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Quantity</label>
                  <input type="number" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Unit Price ($)</label>
                  <input type="number" step="0.01" value={form.unitPrice} onChange={e => setForm({...form, unitPrice: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Min Stock Level</label>
                  <input type="number" value={form.minStockLevel} onChange={e => setForm({...form, minStockLevel: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Supplier</label>
                  <input value={form.supplier} onChange={e => setForm({...form, supplier: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Location</label>
                  <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded-lg p-2" rows={2} />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">{editingId ? 'Update' : 'Create'}</button>
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
