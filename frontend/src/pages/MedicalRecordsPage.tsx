import React, { useState, useEffect } from 'react';
import { medicalRecordService, patientService, authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, FileText, X, ChevronDown, ChevronUp } from 'lucide-react';

interface VitalSigns {
  bloodPressure: string;
  heartRate: number | '';
  temperature: number | '';
  respiratoryRate: number | '';
  oxygenSaturation: number | '';
  weight: number | '';
  height: number | '';
}

interface Diagnosis {
  condition: string;
  icdCode: string;
  notes: string;
}

interface MedicalRecord {
  _id: string;
  recordId: string;
  patientId: any;
  doctorId: any;
  visitDate: string;
  chiefComplaint: string;
  symptoms: string[];
  vitalSigns: VitalSigns;
  diagnosis: Diagnosis[];
  treatment: string;
  notes: string;
  followUpRequired: boolean;
  followUpDate: string;
  createdAt: string;
}

interface Patient { _id: string; firstName: string; lastName: string; patientId: string; }
interface Doctor { _id: string; firstName: string; lastName: string; specialization?: string; }

const MedicalRecordsPage: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const emptyForm = {
    patientId: '', doctorId: '', visitDate: new Date().toISOString().slice(0, 16),
    chiefComplaint: '', symptoms: '', treatment: '', notes: '',
    followUpRequired: false, followUpDate: '',
    bloodPressure: '', heartRate: '', temperature: '', respiratoryRate: '',
    oxygenSaturation: '', weight: '', height: '',
    diagCondition: '', diagIcdCode: '', diagNotes: '',
  };
  const [form, setForm] = useState(emptyForm);
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [recRes, patRes, docRes] = await Promise.all([
        medicalRecordService.getAll(),
        patientService.getAll(),
        authService.getDoctors(),
      ]);
      setRecords(recRes.data);
      setPatients(patRes.data);
      setDoctors(docRes.data);
    } catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      patientId: form.patientId, doctorId: form.doctorId, visitDate: form.visitDate,
      chiefComplaint: form.chiefComplaint,
      symptoms: form.symptoms.split(',').map(s => s.trim()).filter(Boolean),
      treatment: form.treatment, notes: form.notes,
      followUpRequired: form.followUpRequired, followUpDate: form.followUpDate || undefined,
      vitalSigns: {
        bloodPressure: form.bloodPressure,
        heartRate: form.heartRate ? Number(form.heartRate) : undefined,
        temperature: form.temperature ? Number(form.temperature) : undefined,
        respiratoryRate: form.respiratoryRate ? Number(form.respiratoryRate) : undefined,
        oxygenSaturation: form.oxygenSaturation ? Number(form.oxygenSaturation) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
        height: form.height ? Number(form.height) : undefined,
      },
      diagnosis: diagnoses,
    };
    try {
      if (editingId) {
        await medicalRecordService.update(editingId, payload);
      } else {
        await medicalRecordService.create(payload);
      }
      setShowModal(false); setForm(emptyForm); setDiagnoses([]); setEditingId(null);
      fetchData();
    } catch { }
  };

  const addDiagnosis = () => {
    if (form.diagCondition) {
      setDiagnoses([...diagnoses, { condition: form.diagCondition, icdCode: form.diagIcdCode, notes: form.diagNotes }]);
      setForm({ ...form, diagCondition: '', diagIcdCode: '', diagNotes: '' });
    }
  };

  const openEdit = (r: MedicalRecord) => {
    setEditingId(r._id);
    setForm({
      patientId: r.patientId?._id || r.patientId, doctorId: r.doctorId?._id || r.doctorId,
      visitDate: r.visitDate?.slice(0, 16) || '', chiefComplaint: r.chiefComplaint,
      symptoms: r.symptoms?.join(', ') || '', treatment: r.treatment || '', notes: r.notes || '',
      followUpRequired: r.followUpRequired, followUpDate: r.followUpDate?.slice(0, 10) || '',
      bloodPressure: r.vitalSigns?.bloodPressure || '',
      heartRate: r.vitalSigns?.heartRate?.toString() || '',
      temperature: r.vitalSigns?.temperature?.toString() || '',
      respiratoryRate: r.vitalSigns?.respiratoryRate?.toString() || '',
      oxygenSaturation: r.vitalSigns?.oxygenSaturation?.toString() || '',
      weight: r.vitalSigns?.weight?.toString() || '', height: r.vitalSigns?.height?.toString() || '',
      diagCondition: '', diagIcdCode: '', diagNotes: '',
    });
    setDiagnoses(r.diagnosis || []);
    setShowModal(true);
  };

  const getPatientName = (id: string) => { const p = patients.find(p => p._id === id); return p ? `${p.firstName} ${p.lastName}` : id; };
  const getDoctorName = (id: string) => { const d = doctors.find(d => d._id === id); return d ? `Dr. ${d.firstName} ${d.lastName}` : id; };

  const filtered = records.filter(r => {
    const s = search.toLowerCase();
    return r.recordId?.toLowerCase().includes(s) || r.chiefComplaint?.toLowerCase().includes(s) ||
      getPatientName(r.patientId?._id || r.patientId).toLowerCase().includes(s);
  });

  const canCreate = user?.role === 'doctor' || user?.role === 'admin';

  if (loading) return <div className="p-8 text-center">Loading medical records...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><FileText />Medical Records</h1>
        {canCreate && (
          <button onClick={() => { setForm(emptyForm); setDiagnoses([]); setEditingId(null); setShowModal(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <Plus size={20} />New Record
          </button>
        )}
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
        <input type="text" placeholder="Search records..." value={search} onChange={e => setSearch(e.target.value)}
          className="pl-10 pr-4 py-2 border rounded-lg w-full" />
      </div>

      <div className="space-y-4">
        {filtered.map(r => (
          <div key={r._id} className="bg-white rounded-lg shadow border">
            <div className="p-4 flex justify-between items-center cursor-pointer" onClick={() => setExpandedRecord(expandedRecord === r._id ? null : r._id)}>
              <div>
                <p className="font-semibold text-gray-800">{r.recordId} — {r.chiefComplaint}</p>
                <p className="text-sm text-gray-500">
                  Patient: {getPatientName(r.patientId?._id || r.patientId)} | Doctor: {getDoctorName(r.doctorId?._id || r.doctorId)} | {new Date(r.visitDate).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {canCreate && <button onClick={e => { e.stopPropagation(); openEdit(r); }} className="text-blue-600 hover:text-blue-800 text-sm">Edit</button>}
                {expandedRecord === r._id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </div>
            </div>
            {expandedRecord === r._id && (
              <div className="px-4 pb-4 border-t pt-4 grid grid-cols-2 gap-4 text-sm">
                <div><strong>Symptoms:</strong> {r.symptoms?.join(', ') || 'N/A'}</div>
                <div><strong>Treatment:</strong> {r.treatment || 'N/A'}</div>
                {r.vitalSigns && (
                  <div className="col-span-2">
                    <strong>Vital Signs:</strong>
                    <div className="grid grid-cols-4 gap-2 mt-1">
                      {r.vitalSigns.bloodPressure && <span>BP: {r.vitalSigns.bloodPressure}</span>}
                      {r.vitalSigns.heartRate && <span>HR: {r.vitalSigns.heartRate} bpm</span>}
                      {r.vitalSigns.temperature && <span>Temp: {r.vitalSigns.temperature}°C</span>}
                      {r.vitalSigns.oxygenSaturation && <span>SpO2: {r.vitalSigns.oxygenSaturation}%</span>}
                    </div>
                  </div>
                )}
                {r.diagnosis?.length > 0 && (
                  <div className="col-span-2">
                    <strong>Diagnosis:</strong>
                    {r.diagnosis.map((d, i) => (
                      <div key={i} className="ml-4">• {d.condition} {d.icdCode && `(${d.icdCode})`} {d.notes && `— ${d.notes}`}</div>
                    ))}
                  </div>
                )}
                {r.notes && <div className="col-span-2"><strong>Notes:</strong> {r.notes}</div>}
                {r.followUpRequired && <div className="col-span-2"><strong>Follow-Up:</strong> {r.followUpDate ? new Date(r.followUpDate).toLocaleDateString() : 'Required'}</div>}
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center text-gray-500 py-8">No medical records found.</p>}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingId ? 'Edit' : 'New'} Medical Record</h2>
              <button onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Patient *</label>
                  <select required value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})} className="w-full border rounded-lg p-2">
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.firstName} {p.lastName} ({p.patientId})</option>)}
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
                  <label className="block text-sm font-medium mb-1">Visit Date *</label>
                  <input type="datetime-local" required value={form.visitDate} onChange={e => setForm({...form, visitDate: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Chief Complaint *</label>
                  <input type="text" required value={form.chiefComplaint} onChange={e => setForm({...form, chiefComplaint: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Symptoms (comma-separated)</label>
                <input type="text" value={form.symptoms} onChange={e => setForm({...form, symptoms: e.target.value})} className="w-full border rounded-lg p-2" placeholder="headache, fever, cough" />
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Vital Signs</h3>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Blood Pressure</label>
                    <input type="text" placeholder="120/80" value={form.bloodPressure} onChange={e => setForm({...form, bloodPressure: e.target.value})} className="w-full border rounded p-2" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Heart Rate (bpm)</label>
                    <input type="number" placeholder="72" value={form.heartRate} onChange={e => setForm({...form, heartRate: e.target.value})} className="w-full border rounded p-2" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Temperature (°C)</label>
                    <input type="number" step="0.1" placeholder="36.5" value={form.temperature} onChange={e => setForm({...form, temperature: e.target.value})} className="w-full border rounded p-2" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">SpO2 (%)</label>
                    <input type="number" placeholder="98" value={form.oxygenSaturation} onChange={e => setForm({...form, oxygenSaturation: e.target.value})} className="w-full border rounded p-2" />
                  </div>
                </div>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">Diagnosis</h3>
                {diagnoses.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 mb-1 text-sm">
                    <span>• {d.condition} {d.icdCode && `(${d.icdCode})`}</span>
                    <button type="button" onClick={() => setDiagnoses(diagnoses.filter((_, j) => j !== i))} className="text-red-500">×</button>
                  </div>
                ))}
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <input type="text" placeholder="Condition" value={form.diagCondition} onChange={e => setForm({...form, diagCondition: e.target.value})} className="border rounded p-2" />
                  <input type="text" placeholder="ICD Code" value={form.diagIcdCode} onChange={e => setForm({...form, diagIcdCode: e.target.value})} className="border rounded p-2" />
                  <button type="button" onClick={addDiagnosis} className="bg-gray-200 rounded p-2 hover:bg-gray-300">+ Add</button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Treatment</label>
                <textarea value={form.treatment} onChange={e => setForm({...form, treatment: e.target.value})} className="w-full border rounded-lg p-2" rows={2} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded-lg p-2" rows={2} />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.followUpRequired} onChange={e => setForm({...form, followUpRequired: e.target.checked})} />
                  Follow-up Required
                </label>
                {form.followUpRequired && <input type="date" value={form.followUpDate} onChange={e => setForm({...form, followUpDate: e.target.value})} className="border rounded p-2" />}
              </div>
              <div className="flex gap-3">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">{editingId ? 'Update' : 'Create'} Record</button>
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalRecordsPage;
