import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { patientService, appointmentService, billingService, medicalRecordService, prescriptionService, labResultService } from '../services/api';
import { User, Calendar, FileText, Banknote, Pill, TestTube2 } from 'lucide-react';
import { CURRENCY_SYMBOL } from '../config/locale';

interface PatientInfo { _id: string; patientId: string; firstName: string; lastName: string; email: string; phone: string; dateOfBirth: string; bloodType: string; allergies: string[]; }
interface Appointment { _id: string; appointmentId: string; appointmentDate: string; reason: string; status: string; duration: number; notes: string; }
interface Invoice { _id: string; invoiceNumber: string; totalAmount: number; amountPaid: number; status: string; dueDate: string; }
interface MedicalRecord { _id: string; recordId: string; visitDate: string; chiefComplaint: string; diagnosis: { condition: string }[]; treatment: string; }
interface Prescription { _id: string; prescriptionId: string; prescribedDate: string; medications: { name: string; dosage: string; frequency: string; }[]; status: string; }
interface LabResult { _id: string; labResultId: string; testName: string; testDate: string; status: string; }

const PatientPortalPage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [patient, setPatient] = useState<PatientInfo | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const validTabs = ['overview', 'appointments', 'records', 'prescriptions', 'lab-results', 'billing'];
  const queryTab = new URLSearchParams(location.search).get('tab') ?? '';
  const [activeTab, setActiveTab] = useState(validTabs.includes(queryTab) ? queryTab : 'overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const patRes = await patientService.getMe();
        const myPatient = patRes.data;
        if (myPatient) {
          setPatient(myPatient);
          const [apptRes, billRes, recRes, rxRes, labRes] = await Promise.all([
            appointmentService.getByPatient(myPatient._id),
            billingService.getByPatient(myPatient._id),
            medicalRecordService.getByPatient(myPatient._id),
            prescriptionService.getByPatient(myPatient._id),
            labResultService.getByPatient(myPatient._id),
          ]);
          setAppointments(apptRes.data);
          setInvoices(billRes.data);
          setRecords(recRes.data);
          setPrescriptions(rxRes.data);
          setLabResults(labRes.data);
        }
      } catch { } finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const statusColors: Record<string, string> = {
    scheduled: 'bg-blue-100 text-blue-800', completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800', pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800', 'partially-paid': 'bg-yellow-100 text-yellow-800',
    overdue: 'bg-red-100 text-red-800', active: 'bg-green-100 text-green-800',
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'records', label: 'Medical Records', icon: FileText },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
    { id: 'lab-results', label: 'Lab Results', icon: TestTube2 },
    { id: 'billing', label: 'Billing', icon: Banknote },
  ];

  if (loading) return <div className="p-8 text-center">Loading your portal...</div>;
  if (!patient) return <div className="p-8 text-center text-gray-500">No patient profile found for your account. Please contact the clinic.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Health Portal</h1>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition ${activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <tab.icon size={16} />{tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold mb-4">Personal Information</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Name:</strong> {patient.firstName} {patient.lastName}</p>
              <p><strong>Patient ID:</strong> {patient.patientId}</p>
              <p><strong>Email:</strong> {patient.email}</p>
              <p><strong>Phone:</strong> {patient.phone}</p>
              {patient.dateOfBirth && <p><strong>DOB:</strong> {new Date(patient.dateOfBirth).toLocaleDateString()}</p>}
              {patient.bloodType && <p><strong>Blood Type:</strong> {patient.bloodType}</p>}
              {patient.allergies?.length > 0 && <p><strong>Allergies:</strong> {patient.allergies.join(', ')}</p>}
            </div>
          </div>
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg"><Calendar className="text-blue-600" size={24} /></div>
              <div><p className="text-2xl font-bold">{appointments.filter(a => a.status === 'scheduled').length}</p><p className="text-sm text-gray-500">Upcoming Appointments</p></div>
            </div>
            <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg"><Pill className="text-green-600" size={24} /></div>
              <div><p className="text-2xl font-bold">{prescriptions.filter(p => p.status === 'active').length}</p><p className="text-sm text-gray-500">Active Prescriptions</p></div>
            </div>
            <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg"><Banknote className="text-orange-600" size={24} /></div>
              <div><p className="text-2xl font-bold">${invoices.filter(i => i.status !== 'paid' && i.status !== 'cancelled').reduce((s, i) => s + (i.totalAmount - i.amountPaid), 0).toLocaleString()}</p><p className="text-sm text-gray-500">Outstanding Balance</p></div>
            </div>
          </div>
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Date</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Reason</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Duration</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
            </tr></thead>
            <tbody>
              {appointments.sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()).map(a => (
                <tr key={a._id} className="border-t">
                  <td className="px-4 py-3 text-sm">{new Date(a.appointmentDate).toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm">{a.reason}</td>
                  <td className="px-4 py-3 text-sm">{a.duration} min</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[a.status] || 'bg-gray-100'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <p className="text-center text-gray-500 py-8">No appointments found.</p>}
        </div>
      )}

      {/* Medical Records Tab */}
      {activeTab === 'records' && (
        <div className="space-y-4">
          {records.map(r => (
            <div key={r._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between"><p className="font-semibold">{r.chiefComplaint}</p><p className="text-sm text-gray-500">{new Date(r.visitDate).toLocaleDateString()}</p></div>
              {r.diagnosis?.length > 0 && <p className="text-sm mt-2"><strong>Diagnosis:</strong> {r.diagnosis.map(d => d.condition).join(', ')}</p>}
              {r.treatment && <p className="text-sm mt-1"><strong>Treatment:</strong> {r.treatment}</p>}
            </div>
          ))}
          {records.length === 0 && <p className="text-center text-gray-500 py-8">No medical records found.</p>}
        </div>
      )}

      {/* Prescriptions Tab */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-4">
          {prescriptions.map(rx => (
            <div key={rx._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-center">
                <p className="font-semibold">{rx.prescriptionId}</p>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[rx.status] || 'bg-gray-100'}`}>{rx.status}</span>
              </div>
              <p className="text-sm text-gray-500">{new Date(rx.prescribedDate).toLocaleDateString()}</p>
              <div className="mt-2 space-y-1">
                {rx.medications?.map((m, i) => (
                  <p key={i} className="text-sm">• {m.name} — {m.dosage}, {m.frequency}</p>
                ))}
              </div>
            </div>
          ))}
          {prescriptions.length === 0 && <p className="text-center text-gray-500 py-8">No prescriptions found.</p>}
        </div>
      )}

      {/* Lab Results Tab */}
      {activeTab === 'lab-results' && (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Test</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Date</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
            </tr></thead>
            <tbody>
              {labResults.map(l => (
                <tr key={l._id} className="border-t">
                  <td className="px-4 py-3 text-sm">{l.testName}</td>
                  <td className="px-4 py-3 text-sm">{new Date(l.testDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[l.status] || 'bg-gray-100'}`}>{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {labResults.length === 0 && <p className="text-center text-gray-500 py-8">No lab results found.</p>}
        </div>
      )}

      {/* Billing Tab */}
      {activeTab === 'billing' && (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Invoice</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Total</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Paid</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Balance</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Due</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
            </tr></thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv._id} className="border-t">
                  <td className="px-4 py-3 text-sm font-mono">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 text-sm text-right">{CURRENCY_SYMBOL}{inv.totalAmount?.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-right">{CURRENCY_SYMBOL}{inv.amountPaid?.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-right font-medium">{CURRENCY_SYMBOL}{(inv.totalAmount - inv.amountPaid).toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[inv.status] || 'bg-gray-100'}`}>{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoices.length === 0 && <p className="text-center text-gray-500 py-8">No invoices found.</p>}
        </div>
      )}
    </div>
  );
};

export default PatientPortalPage;
