import React, { useState, useEffect } from 'react';
import { labResultService, patientService, authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, TestTube2, X, Eye, Edit2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import Pagination from '../components/Pagination';

interface ResultParam { parameter: string; value: string; unit: string; referenceRange: string; flag: string; }
interface LabResult {
  _id: string; labResultId: string; patientId: any; doctorId: any;
  testName: string; testCategory: string; testDate: string;
  results: ResultParam[]; summary: string; status: string; notes: string;
}
interface Patient { _id: string; firstName: string; lastName: string; patientId: string; }
interface Doctor { _id: string; firstName: string; lastName: string; }

const LabResultsPage: React.FC = () => {
  const { user } = useAuth();
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<string>('testDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  useEffect(() => { setCurrentPage(1); }, [search]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingResult, setViewingResult] = useState<LabResult | null>(null);

  const emptyParam: ResultParam = { parameter: '', value: '', unit: '', referenceRange: '', flag: 'normal' };
  const [form, setForm] = useState({ patientId: '', doctorId: '', testName: '', testCategory: 'other', summary: '', notes: '', status: 'pending' });
  const [resultParams, setResultParams] = useState<ResultParam[]>([{ ...emptyParam }]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [labRes, patRes, docRes] = await Promise.all([
        labResultService.getAll(), patientService.getAll(), authService.getDoctors(),
      ]);
      setLabResults(labRes.data);
      setPatients(patRes.data);
      setDoctors(docRes.data);
    } catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, results: resultParams.filter(r => r.parameter) };
    try {
      if (editingId) { await labResultService.update(editingId, payload); }
      else { await labResultService.create(payload); }
      setShowModal(false); fetchData();
    } catch { }
  };

  const updateParam = (i: number, field: keyof ResultParam, value: string) => {
    const updated = [...resultParams];
    updated[i] = { ...updated[i], [field]: value };
    setResultParams(updated);
  };

  const getPatientName = (id: string) => { const p = patients.find(p => p._id === id); return p ? `${p.firstName} ${p.lastName}` : id; };
  const getDoctorName = (id: string) => { const d = doctors.find(d => d._id === id); return d ? `Dr. ${d.firstName} ${d.lastName}` : id; };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800', 'in-progress': 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
  };

  const flagColors: Record<string, string> = {
    normal: 'text-green-600', high: 'text-red-600', low: 'text-orange-600', critical: 'text-red-800 font-bold',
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

  const filtered = labResults.filter(r => {
    const s = search.toLowerCase();
    return r.labResultId?.toLowerCase().includes(s) || r.testName?.toLowerCase().includes(s) ||
      r.testCategory?.toLowerCase().includes(s) || getPatientName(r.patientId?._id || r.patientId).toLowerCase().includes(s);
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortField === 'testDate') return (new Date(a.testDate).getTime() - new Date(b.testDate).getTime()) * dir;
    if (sortField === 'patient') return getPatientName(a.patientId?._id || a.patientId).localeCompare(getPatientName(b.patientId?._id || b.patientId)) * dir;
    const valA = (a as any)[sortField] || '';
    const valB = (b as any)[sortField] || '';
    return String(valA).localeCompare(String(valB)) * dir;
  });

  const canCreate = user?.role === 'doctor' || user?.role === 'admin' || user?.role === 'nurse';

  if (loading) return <div className="p-8 text-center">Loading lab results...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><TestTube2 />Lab Results</h1>
        {canCreate && (
          <button onClick={() => {
            setForm({ patientId: '', doctorId: '', testName: '', testCategory: 'other', summary: '', notes: '', status: 'pending' });
            setResultParams([{ ...emptyParam }]); setEditingId(null); setShowModal(true);
          }} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <Plus size={20} />New Lab Result
          </button>
        )}
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
        <input type="text" placeholder="Search lab results..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 pr-4 py-2 border rounded-lg w-full" />
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50"><tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('labResultId')}><span className="inline-flex items-center gap-1">ID <SortIcon field="labResultId" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('patient')}><span className="inline-flex items-center gap-1">Patient <SortIcon field="patient" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('testName')}><span className="inline-flex items-center gap-1">Test Name <SortIcon field="testName" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('testCategory')}><span className="inline-flex items-center gap-1">Category <SortIcon field="testCategory" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('testDate')}><span className="inline-flex items-center gap-1">Date <SortIcon field="testDate" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 cursor-pointer select-none" onClick={() => handleSort('status')}><span className="inline-flex items-center gap-1">Status <SortIcon field="status" /></span></th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).map(r => (
              <tr key={r._id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono">{r.labResultId}</td>
                <td className="px-4 py-3 text-sm">{getPatientName(r.patientId?._id || r.patientId)}</td>
                <td className="px-4 py-3 text-sm">{r.testName}</td>
                <td className="px-4 py-3 text-sm capitalize">{r.testCategory}</td>
                <td className="px-4 py-3 text-sm">{new Date(r.testDate).toLocaleDateString()}</td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[r.status] || ''}`}>{r.status}</span></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                  <button onClick={() => setViewingResult(r)}
                    className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 hover:bg-gray-200 px-2 py-1 rounded text-xs">
                    <Eye size={14} /> View
                  </button>
                  {canCreate && <button onClick={() => {
                    setEditingId(r._id);
                    setForm({ patientId: r.patientId?._id || r.patientId, doctorId: r.doctorId?._id || r.doctorId, testName: r.testName, testCategory: r.testCategory, summary: r.summary || '', notes: r.notes || '', status: r.status });
                    setResultParams(r.results?.length ? r.results : [{ ...emptyParam }]);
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
        {filtered.length === 0 && <p className="text-center text-gray-500 py-8">No lab results found.</p>}
      </div>

      {/* View Result Modal */}
      {viewingResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{viewingResult.testName} — {viewingResult.labResultId}</h2>
              <button onClick={() => setViewingResult(null)}><X size={24} /></button>
            </div>
            <div className="space-y-3 text-sm">
              <p><strong>Patient:</strong> {getPatientName(viewingResult.patientId?._id || viewingResult.patientId)}</p>
              <p><strong>Doctor:</strong> {getDoctorName(viewingResult.doctorId?._id || viewingResult.doctorId)}</p>
              <p><strong>Date:</strong> {new Date(viewingResult.testDate).toLocaleDateString()}</p>
              {viewingResult.results?.length > 0 && (
                <table className="w-full border mt-2">
                  <thead className="bg-gray-50"><tr>
                    <th className="px-3 py-2 text-left border">Parameter</th>
                    <th className="px-3 py-2 text-left border">Value</th>
                    <th className="px-3 py-2 text-left border">Unit</th>
                    <th className="px-3 py-2 text-left border">Ref Range</th>
                    <th className="px-3 py-2 text-left border">Flag</th>
                  </tr></thead>
                  <tbody>
                    {viewingResult.results.map((r, i) => (
                      <tr key={i}><td className="px-3 py-2 border">{r.parameter}</td><td className="px-3 py-2 border">{r.value}</td>
                        <td className="px-3 py-2 border">{r.unit}</td><td className="px-3 py-2 border">{r.referenceRange}</td>
                        <td className={`px-3 py-2 border capitalize ${flagColors[r.flag]}`}>{r.flag}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              {viewingResult.summary && <p><strong>Summary:</strong> {viewingResult.summary}</p>}
              {viewingResult.notes && <p><strong>Notes:</strong> {viewingResult.notes}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingId ? 'Edit' : 'New'} Lab Result</h2>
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
                <div>
                  <label className="block text-sm font-medium mb-1">Test Name *</label>
                  <input required type="text" value={form.testName} onChange={e => setForm({...form, testName: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={form.testCategory} onChange={e => setForm({...form, testCategory: e.target.value})} className="w-full border rounded-lg p-2">
                    <option value="blood">Blood</option><option value="urine">Urine</option><option value="imaging">Imaging</option>
                    <option value="pathology">Pathology</option><option value="microbiology">Microbiology</option><option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded-lg p-2">
                  <option value="pending">Pending</option><option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option><option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium">Test Results</h3>
                  <button type="button" onClick={() => setResultParams([...resultParams, { ...emptyParam }])} className="text-blue-600 text-sm">+ Add Parameter</button>
                </div>
                {resultParams.map((rp, i) => (
                  <div key={i} className="grid grid-cols-6 gap-2 mb-2">
                    <input type="text" placeholder="Parameter" value={rp.parameter} onChange={e => updateParam(i, 'parameter', e.target.value)} className="border rounded p-2" />
                    <input type="text" placeholder="Value" value={rp.value} onChange={e => updateParam(i, 'value', e.target.value)} className="border rounded p-2" />
                    <input type="text" placeholder="Unit" value={rp.unit} onChange={e => updateParam(i, 'unit', e.target.value)} className="border rounded p-2" />
                    <input type="text" placeholder="Ref Range" value={rp.referenceRange} onChange={e => updateParam(i, 'referenceRange', e.target.value)} className="border rounded p-2" />
                    <select value={rp.flag} onChange={e => updateParam(i, 'flag', e.target.value)} className="border rounded p-2">
                      <option value="normal">Normal</option><option value="high">High</option><option value="low">Low</option><option value="critical">Critical</option>
                    </select>
                    {resultParams.length > 1 && <button type="button" onClick={() => setResultParams(resultParams.filter((_, j) => j !== i))} className="text-red-500 p-2">×</button>}
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Summary</label>
                <textarea value={form.summary} onChange={e => setForm({...form, summary: e.target.value})} className="w-full border rounded-lg p-2" rows={2} />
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

export default LabResultsPage;
