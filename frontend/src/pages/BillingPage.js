import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { billingService, patientService } from '../services/api';
import { Plus, AlertCircle, DollarSign, Search, Trash2, X } from 'lucide-react';

const emptyService = { serviceDescription: '', quantity: 1, unitPrice: 0, totalPrice: 0 };

export default function BillingPage() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    patientId: '',
    services: [{ ...emptyService }],
    taxRate: 0,
    discount: 0,
    dueDate: '',
    notes: '',
  });
  const [paymentData, setPaymentData] = useState({
    amountPaid: '',
    paymentMethod: 'cash',
  });

  useEffect(() => {
    fetchInvoices();
    if (user.role !== 'patient') {
      fetchPatients();
    }
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await patientService.getAll();
      setPatients(response.data);
    } catch (err) {
      console.error('Failed to load patients', err);
    }
  };

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      let response;
      if (user.role === 'patient') {
        response = await billingService.getByPatient(user.id);
      } else {
        response = await billingService.getAll();
      }
      setInvoices(response.data);
    } catch (err) {
      setError('Failed to load invoices');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateServiceLine = (index, field, value) => {
    const updated = [...formData.services];
    updated[index][field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      updated[index].totalPrice = (parseFloat(updated[index].quantity) || 0) * (parseFloat(updated[index].unitPrice) || 0);
    }
    setFormData({ ...formData, services: updated });
  };

  const addServiceLine = () => {
    setFormData({ ...formData, services: [...formData.services, { ...emptyService }] });
  };

  const removeServiceLine = (index) => {
    if (formData.services.length <= 1) return;
    const updated = formData.services.filter((_, i) => i !== index);
    setFormData({ ...formData, services: updated });
  };

  const getSubtotal = () => formData.services.reduce((sum, s) => sum + (s.totalPrice || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await billingService.create(formData);
      fetchInvoices();
      setShowModal(false);
      setFormData({
        patientId: '',
        services: [{ ...emptyService }],
        taxRate: 0,
        discount: 0,
        dueDate: '',
        notes: '',
      });
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create invoice');
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      await billingService.recordPayment(selectedInvoice._id, {
        ...paymentData,
        amountPaid: parseFloat(paymentData.amountPaid),
      });
      fetchInvoices();
      setShowPaymentModal(false);
      setPaymentData({ amountPaid: '', paymentMethod: 'cash' });
      setSelectedInvoice(null);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment');
    }
  };

  const getPatientName = (invoice) => {
    if (invoice.patientId?.firstName) {
      return `${invoice.patientId.firstName} ${invoice.patientId.lastName}`;
    }
    const p = patients.find((p) => p._id === invoice.patientId);
    return p ? `${p.firstName} ${p.lastName}` : '-';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-orange-100 text-orange-700';
      case 'partially-paid': return 'bg-yellow-100 text-yellow-700';
      case 'overdue': return 'bg-red-100 text-red-700';
      case 'cancelled': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    const term = searchTerm.toLowerCase();
    return (
      (inv.invoiceNumber || '').toLowerCase().includes(term) ||
      (inv.status || '').toLowerCase().includes(term) ||
      getPatientName(inv).toLowerCase().includes(term)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Billing & Invoices</h1>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          {(user.role === 'admin' || user.role === 'receptionist') && (
            <button
              onClick={() => {
                setFormData({
                  patientId: '',
                  services: [{ ...emptyService }],
                  taxRate: 0,
                  discount: 0,
                  dueDate: '',
                  notes: '',
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={20} />
              Create Invoice
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading invoices...</div>
        </div>
      ) : filteredInvoices.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">{searchTerm ? 'No invoices match your search' : 'No invoices found'}</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200">
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Invoice #</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Patient</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Total</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Paid</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Balance</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Due Date</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice) => (
                <tr key={invoice._id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-700 font-mono">{invoice.invoiceNumber}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{getPatientName(invoice)}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 font-medium">${(invoice.totalAmount || 0).toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-green-600">${(invoice.amountPaid || 0).toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-red-600 font-medium">
                    ${((invoice.totalAmount || 0) - (invoice.amountPaid || 0)).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (user.role === 'admin' || user.role === 'receptionist') && (
                      <button
                        onClick={() => {
                          setSelectedInvoice(invoice);
                          setPaymentData({ amountPaid: '', paymentMethod: 'cash' });
                          setShowPaymentModal(true);
                        }}
                        className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition text-xs"
                      >
                        <DollarSign size={14} />
                        Pay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Invoice Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-gray-800">Create Invoice</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
                  <select
                    value={formData.patientId}
                    onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.firstName} {p.lastName} ({p.patientId})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Service Line Items */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-md font-semibold text-gray-700">Services</h3>
                  <button
                    type="button"
                    onClick={addServiceLine}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Plus size={16} /> Add Service
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.services.map((service, index) => (
                    <div key={index} className="flex items-end gap-2 p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                        <input
                          type="text"
                          value={service.serviceDescription}
                          onChange={(e) => updateServiceLine(index, 'serviceDescription', e.target.value)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="e.g., Consultation, X-Ray"
                          required
                        />
                      </div>
                      <div className="w-20">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={service.quantity}
                          onChange={(e) => updateServiceLine(index, 'quantity', parseInt(e.target.value) || 1)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="w-28">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Unit Price</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={service.unitPrice}
                          onChange={(e) => updateServiceLine(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="w-24 text-right">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Total</label>
                        <p className="py-1.5 text-sm font-medium">${(service.totalPrice || 0).toFixed(2)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeServiceLine(index)}
                        className="text-red-500 hover:text-red-700 pb-1"
                        disabled={formData.services.length <= 1}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.taxRate}
                    onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600">Subtotal: ${getSubtotal().toFixed(2)}</p>
                  <p className="text-xs text-gray-600">Tax: ${((getSubtotal() * (formData.taxRate || 0)) / 100).toFixed(2)}</p>
                  <p className="text-xs text-gray-600">Discount: -${(formData.discount || 0).toFixed(2)}</p>
                  <p className="text-sm font-bold text-gray-800 border-t mt-1 pt-1">
                    Total: ${(getSubtotal() + (getSubtotal() * (formData.taxRate || 0)) / 100 - (formData.discount || 0)).toFixed(2)}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  rows="2"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  Create Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">Record Payment</h2>
              <button onClick={() => setShowPaymentModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePayment} className="p-6 space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg space-y-1">
                <p className="text-sm text-gray-600">Invoice: <span className="font-medium">{selectedInvoice.invoiceNumber}</span></p>
                <p className="text-sm text-gray-600">Patient: <span className="font-medium">{getPatientName(selectedInvoice)}</span></p>
                <p className="text-sm text-gray-600">Total Amount: <span className="font-medium">${(selectedInvoice.totalAmount || 0).toFixed(2)}</span></p>
                <p className="text-sm text-gray-600">Already Paid: <span className="font-medium text-green-600">${(selectedInvoice.amountPaid || 0).toFixed(2)}</span></p>
                <p className="text-sm font-bold text-red-600 border-t pt-1 mt-1">
                  Balance Due: ${((selectedInvoice.totalAmount || 0) - (selectedInvoice.amountPaid || 0)).toFixed(2)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount to Pay *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={(selectedInvoice.totalAmount || 0) - (selectedInvoice.amountPaid || 0)}
                  value={paymentData.amountPaid}
                  onChange={(e) => setPaymentData({ ...paymentData, amountPaid: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                <select
                  value={paymentData.paymentMethod}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="cash">Cash</option>
                  <option value="credit-card">Credit Card</option>
                  <option value="debit-card">Debit Card</option>
                  <option value="bank-transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-medium"
                >
                  Record Payment
                </button>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
