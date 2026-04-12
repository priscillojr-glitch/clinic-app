import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { billingService, patientService } from '../services/api';
import { Plus, AlertCircle, Banknote, Search, Trash2, X, Printer, Eye, User, CalendarDays, Clock, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { CURRENCY_SYMBOL, formatCurrency } from '../config/locale';
import Pagination from '../components/Pagination';

interface ServiceLine {
  serviceDescription: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Patient {
  _id: string;
  patientId: string;
  firstName: string;
  lastName: string;
}

interface Invoice {
  _id: string;
  invoiceNumber: string;
  patientId: any;
  totalAmount: number;
  amountPaid: number;
  status: string;
  dueDate?: string;
  services: ServiceLine[];
}

interface BillingFormData {
  patientId: string;
  services: ServiceLine[];
  taxRate: number;
  discount: number;
  dueDate: string;
  notes: string;
}

interface PaymentData {
  amountPaid: string;
  paymentMethod: string;
}

const emptyService: ServiceLine = { serviceDescription: '', quantity: 1, unitPrice: 0, totalPrice: 0 };

const BillingPage: React.FC = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<string>('invoiceNumber');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  useEffect(() => { setCurrentPage(1); }, [searchTerm]);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [formData, setFormData] = useState<BillingFormData>({
    patientId: '',
    services: [{ ...emptyService }],
    taxRate: 0,
    discount: 0,
    dueDate: '',
    notes: '',
  });
  const [paymentData, setPaymentData] = useState<PaymentData>({
    amountPaid: '',
    paymentMethod: 'cash',
  });

  useEffect(() => {
    fetchInvoices();
    if (user?.role !== 'patient') {
      fetchPatients();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      if (user?.role === 'patient') {
        response = await billingService.getByPatient(user.id);
      } else {
        response = await billingService.getAll();
      }
      setInvoices(response.data);
    } catch {
      setError('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const updateServiceLine = (index: number, field: keyof ServiceLine, value: string | number) => {
    const updated = [...formData.services];
    (updated[index] as any)[field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      updated[index].totalPrice = (Number(updated[index].quantity) || 0) * (Number(updated[index].unitPrice) || 0);
    }
    setFormData({ ...formData, services: updated });
  };

  const addServiceLine = () => {
    setFormData({ ...formData, services: [...formData.services, { ...emptyService }] });
  };

  const removeServiceLine = (index: number) => {
    if (formData.services.length <= 1) return;
    const updated = formData.services.filter((_, i) => i !== index);
    setFormData({ ...formData, services: updated });
  };

  const getSubtotal = (): number => formData.services.reduce((sum, s) => sum + (s.totalPrice || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await billingService.create(formData);
      fetchInvoices();
      setShowModal(false);
      setFormData({ patientId: '', services: [{ ...emptyService }], taxRate: 0, discount: 0, dueDate: '', notes: '' });
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create invoice');
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await billingService.recordPayment(selectedInvoice!._id, {
        ...paymentData,
        amountPaid: parseFloat(paymentData.amountPaid),
      });
      fetchInvoices();
      setShowPaymentModal(false);
      setPaymentData({ amountPaid: '', paymentMethod: 'cash' });
      setSelectedInvoice(null);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to record payment');
    }
  };

  const getPatientName = (invoice: Invoice): string => {
    if (invoice.patientId?.firstName) {
      return `${invoice.patientId.firstName} ${invoice.patientId.lastName}`;
    }
    const p = patients.find((p) => p._id === invoice.patientId);
    return p ? `${p.firstName} ${p.lastName}` : '-';
  };

  const getStatusColor = (status: string): string => {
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
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortField === 'patient') return getPatientName(a).localeCompare(getPatientName(b)) * dir;
    if (sortField === 'totalAmount' || sortField === 'amountPaid') return ((a as any)[sortField] || 0) - ((b as any)[sortField] || 0) * dir;
    if (sortField === 'balance') return (((a.totalAmount || 0) - (a.amountPaid || 0)) - ((b.totalAmount || 0) - (b.amountPaid || 0))) * dir;
    if (sortField === 'dueDate') return (new Date(a.dueDate || 0).getTime() - new Date(b.dueDate || 0).getTime()) * dir;
    const valA = (a as any)[sortField] || '';
    const valB = (b as any)[sortField] || '';
    return String(valA).localeCompare(String(valB)) * dir;
  });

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

  const printInvoice = (invoice: Invoice) => {
    const patientName = getPatientName(invoice);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>Invoice ${invoice.invoiceNumber}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
        h1 { color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px; }
        .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background-color: #f3f4f6; font-weight: bold; }
        .totals { text-align: right; margin-top: 20px; }
        .totals p { margin: 5px 0; }
        .status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 14px; font-weight: bold; }
        .paid { background: #dcfce7; color: #166534; }
        .pending { background: #ffedd5; color: #9a3412; }
        @media print { body { padding: 20px; } }
      </style></head><body>
      <h1>INVOICE</h1>
      <div class="header">
        <div>
          <p><strong>Invoice #:</strong> ${invoice.invoiceNumber}</p>
          <p><strong>Patient:</strong> ${patientName}</p>
          <p><strong>Due Date:</strong> ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}</p>
        </div>
        <div>
          <p><strong>Status:</strong> <span class="status ${invoice.status === 'paid' ? 'paid' : 'pending'}">${invoice.status.toUpperCase()}</span></p>
        </div>
      </div>
      <table>
        <thead><tr><th>Service</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
        <tbody>
          ${(invoice.services || []).map((s: ServiceLine) => `
            <tr><td>${s.serviceDescription}</td><td>${s.quantity}</td><td>${CURRENCY_SYMBOL}${(s.unitPrice || 0).toFixed(2)}</td><td>${CURRENCY_SYMBOL}${(s.totalPrice || 0).toFixed(2)}</td></tr>
          `).join('')}
        </tbody>
      </table>
      <div class="totals">
        <p><strong>Total Amount:</strong> ${CURRENCY_SYMBOL}${(invoice.totalAmount || 0).toFixed(2)}</p>
        <p><strong>Amount Paid:</strong> ${CURRENCY_SYMBOL}${(invoice.amountPaid || 0).toFixed(2)}</p>
        <p style="font-size: 18px;"><strong>Balance Due:</strong> ${CURRENCY_SYMBOL}${((invoice.totalAmount || 0) - (invoice.amountPaid || 0)).toFixed(2)}</p>
      </div>
      <hr style="margin-top: 40px;" />
      <p style="text-align: center; color: #666; font-size: 12px;">Clinic Management System — Thank you for your payment</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Billing & Invoices</h1>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search invoices..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          {(user?.role === 'admin' || user?.role === 'receptionist') && (
            <button onClick={() => {
              setFormData({ patientId: '', services: [{ ...emptyService }], taxRate: 0, discount: 0, dueDate: '', notes: '' });
              setShowModal(true);
            }}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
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
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('invoiceNumber')}><span className="inline-flex items-center gap-1">Invoice # <SortIcon field="invoiceNumber" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('patient')}><span className="inline-flex items-center gap-1">Patient <SortIcon field="patient" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('totalAmount')}><span className="inline-flex items-center gap-1">Total <SortIcon field="totalAmount" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('amountPaid')}><span className="inline-flex items-center gap-1">Paid <SortIcon field="amountPaid" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('balance')}><span className="inline-flex items-center gap-1">Balance <SortIcon field="balance" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('dueDate')}><span className="inline-flex items-center gap-1">Due Date <SortIcon field="dueDate" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('status')}><span className="inline-flex items-center gap-1">Status <SortIcon field="status" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).map((invoice) => (
                <tr key={invoice._id} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setViewingInvoice(invoice)}>
                  <td className="px-6 py-4 text-sm text-gray-700 font-mono">{invoice.invoiceNumber}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{getPatientName(invoice)}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 font-medium">{formatCurrency(invoice.totalAmount || 0)}</td>
                  <td className="px-6 py-4 text-sm text-green-600">{formatCurrency(invoice.amountPaid || 0)}</td>
                  <td className="px-6 py-4 text-sm text-red-600 font-medium">
                    {formatCurrency((invoice.totalAmount || 0) - (invoice.amountPaid || 0))}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <button onClick={() => printInvoice(invoice)}
                        className="inline-flex items-center gap-1 bg-gray-600 text-white px-2 py-1 rounded text-xs hover:bg-gray-700 transition">
                        <Printer size={14} /> PDF
                      </button>
                      {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (user?.role === 'admin' || user?.role === 'receptionist') && (
                        <button onClick={() => { setSelectedInvoice(invoice); setPaymentData({ amountPaid: '', paymentMethod: 'cash' }); setShowPaymentModal(true); }}
                          className="inline-flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded text-xs hover:bg-green-700 transition">
                          <Banknote size={14} /> Pay
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredInvoices.length}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={(val) => { setRowsPerPage(val); setCurrentPage(1); }}
          />
        </div>
      )}

      {/* Detail View Modal */}
      {viewingInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4" onClick={() => setViewingInvoice(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <Eye size={20} className="text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-800">Invoice Details</h2>
              </div>
              <button onClick={() => setViewingInvoice(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-mono">{viewingInvoice.invoiceNumber}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(viewingInvoice.status)}`}>
                  {viewingInvoice.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <User size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Patient</p>
                    <p className="text-sm font-medium text-gray-800">{getPatientName(viewingInvoice)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Due Date</p>
                    <p className="text-sm font-medium text-gray-800">
                      {viewingInvoice.dueDate ? new Date(viewingInvoice.dueDate).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Services */}
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Services</p>
                <div className="bg-gray-50 rounded-lg divide-y divide-gray-200">
                  {(viewingInvoice.services || []).map((s, i) => (
                    <div key={i} className="flex justify-between items-center px-4 py-2 text-sm">
                      <div>
                        <span className="text-gray-800">{s.serviceDescription}</span>
                        <span className="text-gray-500 ml-2">x{s.quantity}</span>
                      </div>
                      <span className="font-medium text-gray-800">{formatCurrency(s.totalPrice || 0)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Summary */}
              <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="font-bold text-gray-800">{formatCurrency(viewingInvoice.totalAmount || 0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Amount Paid</span>
                  <span className="font-medium text-green-600">{formatCurrency(viewingInvoice.amountPaid || 0)}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-blue-200 pt-2">
                  <span className="font-bold text-gray-800">Balance Due</span>
                  <span className="font-bold text-red-600">{formatCurrency((viewingInvoice.totalAmount || 0) - (viewingInvoice.amountPaid || 0))}</span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2 sticky bottom-0 bg-white">
              <button onClick={() => { printInvoice(viewingInvoice); }}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition text-sm inline-flex items-center gap-1">
                <Printer size={14} /> Print
              </button>
              {viewingInvoice.status !== 'paid' && viewingInvoice.status !== 'cancelled' && (user?.role === 'admin' || user?.role === 'receptionist') && (
                <button onClick={() => { const inv = viewingInvoice; setViewingInvoice(null); setSelectedInvoice(inv); setPaymentData({ amountPaid: '', paymentMethod: 'cash' }); setShowPaymentModal(true); }}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm inline-flex items-center gap-1">
                  <Banknote size={14} /> Record Payment
                </button>
              )}
              <button onClick={() => setViewingInvoice(null)}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition text-sm">
                Close
              </button>
            </div>
          </div>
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
                  <select value={formData.patientId}
                    onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required>
                    <option value="">Select Patient</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>{p.firstName} {p.lastName} ({p.patientId})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input type="date" value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>

              {/* Service Line Items */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-md font-semibold text-gray-700">Services</h3>
                  <button type="button" onClick={addServiceLine}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
                    <Plus size={16} /> Add Service
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.services.map((service, index) => (
                    <div key={index} className="flex items-end gap-2 p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                        <input type="text" value={service.serviceDescription}
                          onChange={(e) => updateServiceLine(index, 'serviceDescription', e.target.value)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="e.g., Consultation, X-Ray" required />
                      </div>
                      <div className="w-20">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Qty</label>
                        <input type="number" min="1" value={service.quantity}
                          onChange={(e) => updateServiceLine(index, 'quantity', parseInt(e.target.value) || 1)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                      </div>
                      <div className="w-28">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Unit Price</label>
                        <input type="number" min="0" step="0.01" value={service.unitPrice}
                          onChange={(e) => updateServiceLine(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                      </div>
                      <div className="w-24 text-right">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Total</label>
                        <p className="py-1.5 text-sm font-medium">{formatCurrency(service.totalPrice || 0)}</p>
                      </div>
                      <button type="button" onClick={() => removeServiceLine(index)}
                        className="text-red-500 hover:text-red-700 pb-1" disabled={formData.services.length <= 1}>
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
                  <input type="number" min="0" step="0.1" value={formData.taxRate}
                    onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount ({CURRENCY_SYMBOL})</label>
                  <input type="number" min="0" step="0.01" value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600">Subtotal: {formatCurrency(getSubtotal())}</p>
                  <p className="text-xs text-gray-600">Tax: {formatCurrency((getSubtotal() * (formData.taxRate || 0)) / 100)}</p>
                  <p className="text-xs text-gray-600">Discount: -{formatCurrency(formData.discount || 0)}</p>
                  <p className="text-sm font-bold text-gray-800 border-t mt-1 pt-1">
                    Total: {formatCurrency(getSubtotal() + (getSubtotal() * (formData.taxRate || 0)) / 100 - (formData.discount || 0))}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" rows={2} />
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
                  Create Invoice
                </button>
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition font-medium">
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
                <p className="text-sm text-gray-600">Total Amount: <span className="font-medium">{formatCurrency(selectedInvoice.totalAmount || 0)}</span></p>
                <p className="text-sm text-gray-600">Already Paid: <span className="font-medium text-green-600">{formatCurrency(selectedInvoice.amountPaid || 0)}</span></p>
                <p className="text-sm font-bold text-red-600 border-t pt-1 mt-1">
                  Balance Due: {formatCurrency((selectedInvoice.totalAmount || 0) - (selectedInvoice.amountPaid || 0))}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount to Pay *</label>
                <input type="number" step="0.01" min="0.01"
                  max={(selectedInvoice.totalAmount || 0) - (selectedInvoice.amountPaid || 0)}
                  value={paymentData.amountPaid}
                  onChange={(e) => setPaymentData({ ...paymentData, amountPaid: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                <select value={paymentData.paymentMethod}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="cash">Cash</option>
                  <option value="credit-card">Credit Card</option>
                  <option value="debit-card">Debit Card</option>
                  <option value="bank-transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4 border-t">
                <button type="submit"
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-medium">
                  Record Payment
                </button>
                <button type="button" onClick={() => setShowPaymentModal(false)}
                  className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition font-medium">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingPage;
