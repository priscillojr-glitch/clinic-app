import React, { useState, useEffect } from 'react';
import { prescriptionService, patientService, authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, Pill, X, Printer, Edit2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import Pagination from '../components/Pagination';

interface Medication { name: string; dosage: string; frequency: string; duration: string; route: string; instructions: string; }
interface Prescription {
  _id: string; prescriptionId: string; patientId: any; doctorId: any;
  medications: Medication[]; notes: string; status: string;
  prescribedDate: string; expiryDate: string;
}
interface Patient { _id: string; firstName: string; lastName: string; patientId: string; }
interface Doctor { _id: string; firstName: string; lastName: string; specialization?: string; }

const PrescriptionsPage: React.FC = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<string>('prescribedDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  useEffect(() => { setCurrentPage(1); }, [search]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const emptyMed: Medication = { name: '', dosage: '', frequency: '', duration: '', route: 'oral', instructions: '' };
  const [form, setForm] = useState({ patientId: '', doctorId: '', notes: '', expiryDate: '', status: 'active' });
  const [medications, setMedications] = useState<Medication[]>([{ ...emptyMed }]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [rxRes, patRes, docRes] = await Promise.all([
        prescriptionService.getAll(), patientService.getAll(), authService.getDoctors(),
      ]);
      setPrescriptions(rxRes.data);
      setPatients(patRes.data);
      setDoctors(docRes.data);
    } catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, medications: medications.filter(m => m.name) };
    try {
      if (editingId) {
        await prescriptionService.update(editingId, payload);
      } else {
        await prescriptionService.create(payload);
      }
      setShowModal(false); fetchData();
    } catch { }
  };

  const updateMed = (index: number, field: keyof Medication, value: string) => {
    const updated = [...medications];
    updated[index] = { ...updated[index], [field]: value };
    setMedications(updated);
  };

  const handlePrint = (rx: Prescription) => {
    const patientName = getPatientName(rx.patientId?._id || rx.patientId);
    const doctorName = getDoctorName(rx.doctorId?._id || rx.doctorId);
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>Prescription ${rx.prescriptionId}</title>
      <style>body{font-family:Arial,sans-serif;padding:40px;} table{width:100%;border-collapse:collapse;margin:20px 0;} th,td{border:1px solid #ddd;padding:8px;text-align:left;} th{background:#f5f5f5;} h1{color:#1e40af;}</style></head><body>
      <h1>Clinic - Prescription</h1>
      <p><strong>Prescription ID:</strong> ${rx.prescriptionId}</p>
      <p><strong>Date:</strong> ${new Date(rx.prescribedDate).toLocaleDateString()}</p>
      <p><strong>Patient:</strong> ${patientName}</p>
      <p><strong>Doctor:</strong> ${doctorName}</p>
      <table><thead><tr><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Route</th><th>Instructions</th></tr></thead><tbody>
      ${rx.medications.map(m => `<tr><td>${m.name}</td><td>${m.dosage}</td><td>${m.frequency}</td><td>${m.duration}</td><td>${m.route}</td><td>${m.instructions || '-'}</td></tr>`).join('')}
      </tbody></table>
      ${rx.notes ? `<p><strong>Notes:</strong> ${rx.notes}</p>` : ''}
      </body></html>`);
    w.document.close();
    w.print();
  };

  const getPatientName = (id: string) => { const p = patients.find(p => p._id === id); return p ? `${p.firstName} ${p.lastName}` : id; };
  const getDoctorName = (id: string) => { const d = doctors.find(d => d._id === id); return d ? `Dr. ${d.firstName} ${d.lastName}` : id; };

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-800', completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800', expired: 'bg-gray-100 text-gray-800',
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

  const filtered = prescriptions.filter(rx => {
    const s = search.toLowerCase();
    return rx.prescriptionId?.toLowerCase().includes(s) || rx.status?.toLowerCase().includes(s) ||
      getPatientName(rx.patientId?._id || rx.patientId).toLowerCase().includes(s) ||
      rx.medications?.some(m => m.name.toLowerCase().includes(s));
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortField === 'prescribedDate') return (new Date(a.prescribedDate).getTime() - new Date(b.prescribedDate).getTime()) * dir;
    if (sortField === 'patient') return getPatientName(a.patientId?._id || a.patientId).localeCompare(getPatientName(b.patientId?._id || b.patientId)) * dir;
    if (sortField === 'doctor') return getDoctorName(a.doctorId?._id || a.doctorId).localeCompare(getDoctorName(b.doctorId?._id || b.doctorId)) * dir;
    if (sortField === 'medications') return (a.medications?.map(m => m.name).join(', ') || '').localeCompare(b.medications?.map(m => m.name).join(', ') || '') * dir;
    const valA = (a as any)[sortField] || '';
    const valB = (b as any)[sortField] || '';
    return String(valA).localeCompare(String(valB)) * dir;
  });

  const canCreate = user?.role === 'doctor' || user?.role === 'admin';

  if (loading) return <div className="p-8 text-center">Loading prescriptions...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Pill />Prescriptions</h1>
        {canCreate && (
          <button onClick={() => { setForm({ patientId: '', doctorId: '', notes: '', expiryDate: '', status: 'active' }); setMedications([{ ...emptyMed }]); setEditingId(null); setShowModal(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <Plus size={20} />New Prescription
          </button>
        )}
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
        <input type="text" placeholder="Search prescriptions..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 pr-4 py-2 border rounded-lg w-full" />
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50"><tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('prescriptionId')}><span className="inline-flex items-center gap-1">ID <SortIcon field="prescriptionId" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('patient')}><span className="inline-flex items-center gap-1">Patient <SortIcon field="patient" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('doctor')}><span className="inline-flex items-center gap-1">Doctor <SortIcon field="doctor" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('medications')}><span className="inline-flex items-center gap-1">Medications <SortIcon field="medications" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('prescribedDate')}><span className="inline-flex items-center gap-1">Date <SortIcon field="prescribedDate" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('status')}><span className="inline-flex items-center gap-1">Status <SortIcon field="status" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).map(rx => (
              <tr key={rx._id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono">{rx.prescriptionId}</td>
                <td className="px-4 py-3 text-sm">{getPatientName(rx.patientId?._id || rx.patientId)}</td>
                <td className="px-4 py-3 text-sm">{getDoctorName(rx.doctorId?._id || rx.doctorId)}</td>
                <td className="px-4 py-3 text-sm">{rx.medications?.map(m => m.name).join(', ')}</td>
                <td className="px-4 py-3 text-sm">{new Date(rx.prescribedDate).toLocaleDateString()}</td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[rx.status] || 'bg-gray-100'}`}>{rx.status}</span></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                  <button onClick={() => handlePrint(rx)}
                    className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 hover:bg-gray-200 px-2 py-1 rounded text-xs" title="Print">
                    <Printer size={14} /> Print
                  </button>
                  {canCreate && <button onClick={() => {
                    setEditingId(rx._id);
                    setForm({ patientId: rx.patientId?._id || rx.patientId, doctorId: rx.doctorId?._id || rx.doctorId, notes: rx.notes || '', expiryDate: rx.expiryDate?.slice(0, 10) || '', status: rx.status });
                    setMedications(rx.medications?.length ? rx.medications : [{ ...emptyMed }]);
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
        {filtered.length === 0 && <p className="text-center text-gray-500 py-8">No prescriptions found.</p>}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingId ? 'Edit' : 'New'} Prescription</h2>
              <button onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Patient *</label>
                  <select required value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})} className="w-full border rounded-lg p-2">
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.firstName} {p.lastName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Doctor *</label>
                  <select required value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})} className="w-full border rounded-lg p-2">
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.firstName} {d.lastName}</option>)}
                  </select>
                </div>
              </div>
              <div className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium">Medications</h3>
                  <button type="button" onClick={() => setMedications([...medications, { ...emptyMed }])} className="text-blue-600 text-sm">+ Add Medication</button>
                </div>
                {medications.map((med, i) => (
                  <div key={i} className="grid grid-cols-6 gap-2 mb-2 items-end">
                    <input type="text" placeholder="Name *" value={med.name} onChange={e => updateMed(i, 'name', e.target.value)} className="border rounded p-2" />
                    <input type="text" placeholder="Dosage *" value={med.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} className="border rounded p-2" />
                    <input type="text" placeholder="Frequency *" value={med.frequency} onChange={e => updateMed(i, 'frequency', e.target.value)} className="border rounded p-2" />
                    <input type="text" placeholder="Duration *" value={med.duration} onChange={e => updateMed(i, 'duration', e.target.value)} className="border rounded p-2" />
                    <select value={med.route} onChange={e => updateMed(i, 'route', e.target.value)} className="border rounded p-2">
                      <option value="oral">Oral</option><option value="topical">Topical</option><option value="injection">Injection</option><option value="inhalation">Inhalation</option><option value="sublingual">Sublingual</option>
                    </select>
                    {medications.length > 1 && <button type="button" onClick={() => setMedications(medications.filter((_, j) => j !== i))} className="text-red-500 p-2">×</button>}
                  </div>
                ))}
              </div>
              {editingId && (
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded-lg p-2">
                    <option value="active">Active</option><option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option><option value="expired">Expired</option>
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded-lg p-2" rows={2} />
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

export default PrescriptionsPage;
