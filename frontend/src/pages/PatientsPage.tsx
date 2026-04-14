import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { patientService, authService } from '../services/api';
import { Plus, Trash2, Edit, AlertCircle, Search, X, Eye, User, Phone, Mail, MapPin, Heart, Shield, AlertTriangle, FileText, ArrowUpDown, ArrowUp, ArrowDown, KeyRound, UserX, UserCheck } from 'lucide-react';
import { PHONE_PLACEHOLDER } from '../config/locale';
import Pagination from '../components/Pagination';

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

interface PatientFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  bloodType: string;
  height: string;
  weight: string;
  allergies: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  emergencyContact: EmergencyContact;
  notes: string;
}

interface Patient {
  _id: string;
  userId?: string;
  patientId: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  bloodType?: string;
  height?: string | number;
  weight?: string | number;
  allergies?: string[];
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  emergencyContact?: EmergencyContact;
  notes?: string;
  isActive?: boolean;
}

const emptyForm: PatientFormData = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  bloodType: '',
  height: '',
  weight: '',
  allergies: '',
  insuranceProvider: '',
  insurancePolicyNumber: '',
  emergencyContact: { name: '', relationship: '', phone: '' },
  notes: '',
};

const PatientsPage: React.FC = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [bloodTypeFilter, setBloodTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortField, setSortField] = useState<string>('patientId');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  useEffect(() => { setCurrentPage(1); }, [searchTerm, genderFilter, bloodTypeFilter, statusFilter]);
  const [formData, setFormData] = useState<PatientFormData>(emptyForm);
  const [viewingPatient, setViewingPatient] = useState<Patient | null>(null);
  const [success, setSuccess] = useState('');
  const [resetTarget, setResetTarget] = useState<Patient | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [authUserByEmail, setAuthUserByEmail] = useState<Record<string, { _id: string; isActive: boolean; loginId?: string }>>({});

  useEffect(() => {
    fetchPatients();
    fetchAuthUsers();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await patientService.getAllIncludingInactive();
      setPatients(response.data);
    } catch {
      setError('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  const fetchAuthUsers = async () => {
    try {
      const response = await authService.getUsers('patient');
      const map: Record<string, { _id: string; isActive: boolean; loginId?: string }> = {};
      response.data.forEach((u: any) => {
        if (u.email) {
          map[u.email.toLowerCase()] = { _id: u._id, isActive: u.isActive, loginId: u.loginId };
        }
      });
      setAuthUserByEmail(map);
    } catch {
      // Non-critical — buttons will just not show status
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget?.email || newPassword.length < 6) return;
    try {
      await authService.resetPasswordByEmail({
        email: resetTarget.email,
        password: newPassword,
        firstName: resetTarget.firstName,
        lastName: resetTarget.lastName,
        phone: resetTarget.phone || '',
      });
      setSuccess(`Password reset for ${resetTarget.firstName} ${resetTarget.lastName}`);
      setResetTarget(null);
      setNewPassword('');
      setError('');
      fetchAuthUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  const togglePatientAccess = async (patient: Patient) => {
    if (!patient.email) return;
    const authUser = authUserByEmail[patient.email.toLowerCase()];
    if (!authUser) return;
    const action = authUser.isActive ? 'deactivate' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${action} login access for ${patient.firstName} ${patient.lastName}?`)) return;
    try {
      await authService.updateUser(authUser._id, { isActive: !authUser.isActive });
      setSuccess(`Patient access ${action}d successfully`);
      fetchAuthUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError(`Failed to ${action} patient access`);
    }
  };

  const handleTogglePatientRecord = async (patient: Patient) => {
    const isCurrentlyActive = patient.isActive !== false;
    const action = isCurrentlyActive ? 'deactivate' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${action} this patient record?${isCurrentlyActive ? ' It will be hidden from dropdowns in other pages.' : ''}`)) return;
    try {
      if (isCurrentlyActive) {
        await patientService.delete(patient._id);
      } else {
        await patientService.update(patient._id, { isActive: true });
      }
      setSuccess(`Patient record ${action}d successfully`);
      fetchPatients();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError(`Failed to ${action} patient record`);
    }
  };

  const handleEdit = (patient: Patient) => {
    setEditingId(patient._id);
    setFormData({
      firstName: patient.firstName || '',
      lastName: patient.lastName || '',
      email: patient.email || '',
      password: '',
      phone: patient.phone || '',
      dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.split('T')[0] : '',
      gender: patient.gender || '',
      address: patient.address || '',
      city: patient.city || '',
      state: patient.state || '',
      zipCode: patient.zipCode || '',
      bloodType: patient.bloodType || '',
      height: patient.height?.toString() || '',
      weight: patient.weight?.toString() || '',
      allergies: (patient.allergies || []).join(', '),
      insuranceProvider: patient.insuranceProvider || '',
      insurancePolicyNumber: patient.insurancePolicyNumber || '',
      emergencyContact: patient.emergencyContact || { name: '', relationship: '', phone: '' },
      notes: patient.notes || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Add clinicId from logged-in user if available
      const submitData = {
        ...formData,
        allergies: formData.allergies
          ? formData.allergies.split(',').map((a) => a.trim()).filter(Boolean)
          : [],
        clinicId: user?.clinicId || undefined,
      };

      if (editingId) {
        await patientService.update(editingId, submitData);
      } else {
        await patientService.create(submitData);
      }
      fetchPatients();
      setShowModal(false);
      setFormData(emptyForm);
      setEditingId(null);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save patient');
    }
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

  const filteredPatients = patients.filter((p) => {
    const term = searchTerm.toLowerCase();
    const authEntry = p.email ? authUserByEmail[p.email.toLowerCase()] : undefined;
    const matchesSearch =
      (p.firstName || '').toLowerCase().includes(term) ||
      (p.lastName || '').toLowerCase().includes(term) ||
      (p.email || '').toLowerCase().includes(term) ||
      (p.patientId || '').toLowerCase().includes(term) ||
      (p.phone || '').includes(term) ||
      (authEntry?.loginId || '').toLowerCase().includes(term);
    const matchesGender = !genderFilter || p.gender === genderFilter;
    const matchesBlood = !bloodTypeFilter || p.bloodType === bloodTypeFilter;
    const matchesStatus = !statusFilter || (statusFilter === 'active' ? p.isActive !== false : p.isActive === false);
    return matchesSearch && matchesGender && matchesBlood && matchesStatus;
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    const valA = sortField === 'name' ? `${a.firstName} ${a.lastName}` : (a as any)[sortField] || '';
    const valB = sortField === 'name' ? `${b.firstName} ${b.lastName}` : (b as any)[sortField] || '';
    return String(valA).localeCompare(String(valB)) * dir;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Patients</h1>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <select value={genderFilter} onChange={(e) => setGenderFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm">
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <select value={bloodTypeFilter} onChange={(e) => setBloodTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm">
            <option value="">All Blood Types</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bt) => (
              <option key={bt} value={bt}>{bt}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {(genderFilter || bloodTypeFilter || statusFilter) && (
            <button onClick={() => { setGenderFilter(''); setBloodTypeFilter(''); setStatusFilter(''); }}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <X size={14} /> Clear filters
            </button>
          )}
          {(user?.role === 'admin' || user?.role === 'receptionist') && (
            <button
              onClick={() => { setEditingId(null); setFormData(emptyForm); setShowModal(true); }}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={20} />
              Add Patient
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

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700">{success}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading patients...</div>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">{searchTerm ? 'No patients match your search' : 'No patients found'}</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200">
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('patientId')}><span className="inline-flex items-center gap-1">Patient ID <SortIcon field="patientId" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('name')}><span className="inline-flex items-center gap-1">Name <SortIcon field="name" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Login ID</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('email')}><span className="inline-flex items-center gap-1">Email <SortIcon field="email" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('phone')}><span className="inline-flex items-center gap-1">Phone <SortIcon field="phone" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('gender')}><span className="inline-flex items-center gap-1">Gender <SortIcon field="gender" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('bloodType')}><span className="inline-flex items-center gap-1">Blood Type <SortIcon field="bloodType" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).map((patient) => (
                <tr key={patient._id} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setViewingPatient(patient)}>
                  <td className="px-6 py-4 text-sm text-gray-700 font-mono">{patient.patientId}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                    {patient.firstName} {patient.lastName}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700 font-mono">{patient.email ? (authUserByEmail[patient.email.toLowerCase()]?.loginId || '-') : '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{patient.email || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{patient.phone || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 capitalize">{patient.gender || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{patient.bloodType || '-'}</td>
                  <td className="px-6 py-4 text-sm" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(patient)}
                        className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-2 py-1 rounded text-xs inline-flex items-center gap-1">
                        <Edit size={14} /> Edit
                      </button>
                      {patient.email && (user?.role === 'admin' || user?.role === 'receptionist') && (
                        <button onClick={() => { setResetTarget(patient); setNewPassword(''); setError(''); }}
                          className="bg-amber-100 text-amber-700 hover:bg-amber-200 px-2 py-1 rounded text-xs inline-flex items-center gap-1">
                          <KeyRound size={14} /> Reset Pwd
                        </button>
                      )}
                      {patient.email && user?.role === 'admin' && authUserByEmail[patient.email.toLowerCase()] && (
                        <button onClick={() => togglePatientAccess(patient)}
                          className={`px-2 py-1 rounded text-xs inline-flex items-center gap-1 ${
                            authUserByEmail[patient.email.toLowerCase()].isActive ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}>
                          {authUserByEmail[patient.email.toLowerCase()].isActive ? <><UserX size={14} /> Deactivate</> : <><UserCheck size={14} /> Activate</>}
                        </button>
                      )}
                      {user?.role === 'admin' && (
                        <button onClick={() => handleTogglePatientRecord(patient)}
                          className={`px-2 py-1 rounded text-xs inline-flex items-center gap-1 ${
                            patient.isActive !== false ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}>
                          {patient.isActive !== false ? <><Trash2 size={14} /> Remove</> : <><UserCheck size={14} /> Restore</>}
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
            totalItems={filteredPatients.length}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={(val) => { setRowsPerPage(val); setCurrentPage(1); }}
          />
        </div>
      )}

      {/* Detail View Modal */}
      {viewingPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4" onClick={() => setViewingPatient(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <Eye size={20} className="text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-800">Patient Details</h2>
              </div>
              <button onClick={() => setViewingPatient(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-mono">{viewingPatient.patientId}</span>
                {viewingPatient.gender && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 capitalize">{viewingPatient.gender}</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User size={24} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-800">{viewingPatient.firstName} {viewingPatient.lastName}</p>
                  {viewingPatient.dateOfBirth && (
                    <p className="text-sm text-gray-500">Born: {new Date(viewingPatient.dateOfBirth).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {viewingPatient.email && authUserByEmail[viewingPatient.email.toLowerCase()]?.loginId && (
                  <div className="flex items-start gap-3">
                    <Shield size={18} className="text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Login ID</p>
                      <p className="text-sm text-gray-800 font-mono">{authUserByEmail[viewingPatient.email.toLowerCase()].loginId}</p>
                    </div>
                  </div>
                )}
                {viewingPatient.email && (
                  <div className="flex items-start gap-3">
                    <Mail size={18} className="text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Email</p>
                      <p className="text-sm text-gray-800">{viewingPatient.email}</p>
                    </div>
                  </div>
                )}
                {viewingPatient.phone && (
                  <div className="flex items-start gap-3">
                    <Phone size={18} className="text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Phone</p>
                      <p className="text-sm text-gray-800">{viewingPatient.phone}</p>
                    </div>
                  </div>
                )}
              </div>

              {(viewingPatient.address || viewingPatient.city) && (
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Address</p>
                    <p className="text-sm text-gray-800">
                      {[viewingPatient.address, viewingPatient.city, viewingPatient.state, viewingPatient.zipCode].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              )}

              {/* Medical Info */}
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Medical Information</p>
                <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Blood Type</p>
                    <p className="text-sm font-medium text-gray-800">{viewingPatient.bloodType || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Height</p>
                    <p className="text-sm font-medium text-gray-800">{viewingPatient.height ? `${viewingPatient.height} cm` : '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Weight</p>
                    <p className="text-sm font-medium text-gray-800">{viewingPatient.weight ? `${viewingPatient.weight} kg` : '-'}</p>
                  </div>
                </div>
              </div>

              {viewingPatient.allergies && viewingPatient.allergies.length > 0 && (
                <div className="flex items-start gap-3">
                  <AlertTriangle size={18} className="text-orange-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Allergies</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {viewingPatient.allergies.map((a, i) => (
                        <span key={i} className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full text-xs">{a}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {(viewingPatient.insuranceProvider || viewingPatient.insurancePolicyNumber) && (
                <div className="flex items-start gap-3">
                  <Shield size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Insurance</p>
                    <p className="text-sm text-gray-800">{viewingPatient.insuranceProvider || '-'}</p>
                    {viewingPatient.insurancePolicyNumber && (
                      <p className="text-xs text-gray-500">Policy: {viewingPatient.insurancePolicyNumber}</p>
                    )}
                  </div>
                </div>
              )}

              {viewingPatient.emergencyContact?.name && (
                <div className="flex items-start gap-3">
                  <Phone size={18} className="text-red-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Emergency Contact</p>
                    <p className="text-sm text-gray-800">{viewingPatient.emergencyContact.name} ({viewingPatient.emergencyContact.relationship})</p>
                    <p className="text-xs text-gray-500">{viewingPatient.emergencyContact.phone}</p>
                  </div>
                </div>
              )}

              {viewingPatient.notes && (
                <div className="flex items-start gap-3">
                  <FileText size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Notes</p>
                    <p className="text-sm text-gray-800 whitespace-pre-wrap">{viewingPatient.notes}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2 sticky bottom-0 bg-white">
              {(user?.role === 'admin' || user?.role === 'receptionist') && (
                <button onClick={() => { const p = viewingPatient; setViewingPatient(null); handleEdit(p); }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm inline-flex items-center gap-1">
                  <Edit size={14} /> Edit
                </button>
              )}
              {viewingPatient.email && (user?.role === 'admin' || user?.role === 'receptionist') && (
                <button onClick={() => { setResetTarget(viewingPatient); setNewPassword(''); setError(''); setViewingPatient(null); }}
                  className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition text-sm inline-flex items-center gap-1">
                  <KeyRound size={14} /> Reset Pwd
                </button>
              )}
              {viewingPatient.email && user?.role === 'admin' && authUserByEmail[viewingPatient.email.toLowerCase()] && (
                <button onClick={() => { togglePatientAccess(viewingPatient); setViewingPatient(null); }}
                  className={`px-4 py-2 rounded-lg transition text-sm inline-flex items-center gap-1 text-white ${
                    authUserByEmail[viewingPatient.email.toLowerCase()].isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                  }`}>
                  {authUserByEmail[viewingPatient.email.toLowerCase()].isActive ? <><UserX size={14} /> Deactivate</> : <><UserCheck size={14} /> Activate</>}
                </button>
              )}
              <button onClick={() => setViewingPatient(null)}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition text-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-gray-800">
                {editingId ? 'Edit Patient' : 'Register New Patient'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Personal Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                    <input type="text" value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                    <input type="text" value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email {!editingId && '*'}</label>
                    <input type="email" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      required={!editingId} />
                  </div>
                  {!editingId && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Login Password *</label>
                      <input type="password" value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        required minLength={6} placeholder="Min 6 characters" />
                      <p className="text-xs text-gray-500 mt-1">Patient will use their email and this password to log in</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input type="tel" value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder={PHONE_PLACEHOLDER} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                    <input type="date" value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                    <select value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div>
                <h3 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Address</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                    <input type="text" value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input type="text" value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                      <input type="text" value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                      <input type="text" value={formData.zipCode}
                        onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Medical Information */}
              <div>
                <h3 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Medical Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Blood Type</label>
                    <select value={formData.bloodType}
                      onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">Unknown</option>
                      <option value="A+">A+</option><option value="A-">A-</option>
                      <option value="B+">B+</option><option value="B-">B-</option>
                      <option value="AB+">AB+</option><option value="AB-">AB-</option>
                      <option value="O+">O+</option><option value="O-">O-</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
                    <input type="number" value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                    <input type="number" value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Allergies (comma-separated)</label>
                  <input type="text" value={formData.allergies}
                    onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g., Penicillin, Peanuts, Latex" />
                </div>
              </div>

              {/* Insurance */}
              <div>
                <h3 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Insurance</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Insurance Provider</label>
                    <input type="text" value={formData.insuranceProvider}
                      onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Policy Number</label>
                    <input type="text" value={formData.insurancePolicyNumber}
                      onChange={(e) => setFormData({ ...formData, insurancePolicyNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div>
                <h3 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Emergency Contact</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input type="text" value={formData.emergencyContact.name}
                      onChange={(e) => setFormData({ ...formData, emergencyContact: { ...formData.emergencyContact, name: e.target.value } })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Relationship</label>
                    <select value={formData.emergencyContact.relationship}
                      onChange={(e) => setFormData({ ...formData, emergencyContact: { ...formData.emergencyContact, relationship: e.target.value } })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">Select</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Parent">Parent</option>
                      <option value="Child">Child</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Friend">Friend</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input type="tel" value={formData.emergencyContact.phone}
                      onChange={(e) => setFormData({ ...formData, emergencyContact: { ...formData.emergencyContact, phone: e.target.value } })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" rows={3} />
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
                  {editingId ? 'Update Patient' : 'Register Patient'}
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

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">Reset Patient Password</h2>
              <button onClick={() => setResetTarget(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600">
                Set a new password for <span className="font-semibold">{resetTarget.firstName} {resetTarget.lastName}</span> ({resetTarget.email})
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password *</label>
                <input type="password" value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  minLength={6} placeholder="Min 6 characters" autoFocus />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleResetPassword} disabled={newPassword.length < 6}
                  className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                  Reset Password
                </button>
                <button onClick={() => setResetTarget(null)}
                  className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition font-medium">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientsPage;
