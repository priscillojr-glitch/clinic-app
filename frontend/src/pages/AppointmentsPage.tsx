import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { appointmentService, patientService, authService } from '../services/api';
import { Plus, Edit, AlertCircle, Search, X, CalendarDays, List, CheckCircle, PlayCircle, XCircle, UserCheck, Eye, Clock, User, Stethoscope, FileText, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import Pagination from '../components/Pagination';

interface Patient {
  _id: string;
  patientId: string;
  firstName: string;
  lastName: string;
}

interface Doctor {
  _id: string;
  firstName: string;
  lastName: string;
  specialization?: string;
}

interface Appointment {
  _id: string;
  appointmentId: string;
  patientId: any;
  doctorId: any;
  appointmentDate: string;
  duration: number;
  reason?: string;
  notes?: string;
  status: string;
}

interface AppointmentFormData {
  patientId: string;
  doctorId: string;
  appointmentDate: string;
  duration: number;
  reason: string;
  notes: string;
  status: string;
}

const AppointmentsPage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'today' | 'today-completed' | 'today-remaining' | 'this-week' | ''>(() => {
    const params = new URLSearchParams(location.search);
    const f = params.get('filter');
    if (f === 'today' || f === 'today-completed' || f === 'today-remaining' || f === 'this-week') return f;
    return '';
  });
  const [viewingAppointment, setViewingAppointment] = useState<Appointment | null>(null);
  const [sortField, setSortField] = useState<string>('appointmentDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  useEffect(() => { setCurrentPage(1); }, [searchTerm, dateFilter]);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [formData, setFormData] = useState<AppointmentFormData>({
    patientId: '',
    doctorId: '',
    appointmentDate: '',
    duration: 30,
    reason: '',
    notes: '',
    status: 'scheduled',
  });

  useEffect(() => {
    fetchAppointments();
    if (user?.role !== 'patient') {
      fetchPatients();
    }
    fetchDoctors();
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

  const fetchDoctors = async () => {
    try {
      const response = await authService.getDoctors();
      setDoctors(response.data);
    } catch (err) {
      console.error('Failed to load doctors', err);
    }
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      let response;
      if (user?.role === 'patient') {
        response = await appointmentService.getByPatient(user.id);
      } else if (user?.role === 'doctor') {
        response = await appointmentService.getByDoctor(user!.id);
      } else {
        response = await appointmentService.getAll();
      }
      setAppointments(response.data);
    } catch {
      setError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (appointment: Appointment) => {
    setEditingId(appointment._id);
    let localDateStr = '';
    if (appointment.appointmentDate) {
      const d = new Date(appointment.appointmentDate);
      localDateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
    setFormData({
      patientId: appointment.patientId?._id || appointment.patientId || '',
      doctorId: appointment.doctorId?._id || appointment.doctorId || '',
      appointmentDate: localDateStr,
      duration: appointment.duration || 30,
      reason: appointment.reason || '',
      notes: appointment.notes || '',
      status: appointment.status || 'scheduled',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        appointmentDate: formData.appointmentDate
          ? new Date(formData.appointmentDate).toISOString()
          : formData.appointmentDate,
      };
      if (editingId) {
        await appointmentService.update(editingId, dataToSend);
      } else {
        await appointmentService.create(dataToSend);
      }
      await fetchAppointments();
      setShowModal(false);
      setFormData({ patientId: '', doctorId: '', appointmentDate: '', duration: 30, reason: '', notes: '', status: 'scheduled' });
      setEditingId(null);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save appointment');
    }
  };

  const getPatientName = (apt: Appointment): string => {
    if (apt.patientId?.firstName) return `${apt.patientId.firstName} ${apt.patientId.lastName}`;
    const p = patients.find((p) => p._id === apt.patientId);
    return p ? `${p.firstName} ${p.lastName}` : apt.patientId || '-';
  };

  const getDoctorName = (apt: Appointment): string => {
    if (apt.doctorId?.firstName) return `Dr. ${apt.doctorId.firstName} ${apt.doctorId.lastName}`;
    const d = doctors.find((d) => d._id === apt.doctorId);
    return d ? `Dr. ${d.firstName} ${d.lastName}` : apt.doctorId || '-';
  };

  const filteredAppointments = appointments.filter((a) => {
    if (dateFilter) {
      const today = new Date().toDateString();
      const aptDate = new Date(a.appointmentDate);
      if (dateFilter === 'today') {
        if (aptDate.toDateString() !== today) return false;
      } else if (dateFilter === 'today-completed') {
        if (aptDate.toDateString() !== today || a.status !== 'completed') return false;
      } else if (dateFilter === 'today-remaining') {
        if (aptDate.toDateString() !== today || a.status === 'completed' || a.status === 'cancelled' || a.status === 'no-show') return false;
      } else if (dateFilter === 'this-week') {
        const now = new Date();
        const endOfWeek = new Date(now);
        endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
        endOfWeek.setHours(23, 59, 59, 999);
        if (aptDate < now || aptDate > endOfWeek || a.status === 'cancelled' || a.status === 'no-show') return false;
      }
    }
    const term = searchTerm.toLowerCase();
    return (
      (a.appointmentId || '').toLowerCase().includes(term) ||
      (a.reason || '').toLowerCase().includes(term) ||
      (a.status || '').toLowerCase().includes(term) ||
      getPatientName(a).toLowerCase().includes(term) ||
      getDoctorName(a).toLowerCase().includes(term)
    );
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortField === 'appointmentDate') return (new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime()) * dir;
    if (sortField === 'duration') return ((a.duration || 0) - (b.duration || 0)) * dir;
    if (sortField === 'patient') return getPatientName(a).localeCompare(getPatientName(b)) * dir;
    if (sortField === 'doctor') return getDoctorName(a).localeCompare(getDoctorName(b)) * dir;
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

  const getStatusBadge = (status: string): string => {
    const styles: Record<string, string> = {
      scheduled: 'bg-blue-100 text-blue-700',
      'checked-in': 'bg-cyan-100 text-cyan-700',
      'in-progress': 'bg-yellow-100 text-yellow-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      'no-show': 'bg-gray-100 text-gray-700',
      'follow-up': 'bg-purple-100 text-purple-700',
    };
    return styles[status] || 'bg-gray-100 text-gray-700';
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await appointmentService.updateStatus(id, newStatus);
      fetchAppointments();
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusActions = (status: string): { label: string; newStatus: string; icon: React.ReactNode; color: string }[] => {
    const actions: Record<string, { label: string; newStatus: string; icon: React.ReactNode; color: string }[]> = {
      scheduled: [
        { label: 'Check In', newStatus: 'checked-in', icon: <UserCheck size={14} />, color: 'bg-cyan-600 hover:bg-cyan-700' },
        { label: 'Cancel', newStatus: 'cancelled', icon: <XCircle size={14} />, color: 'bg-red-600 hover:bg-red-700' },
      ],
      'checked-in': [
        { label: 'Start', newStatus: 'in-progress', icon: <PlayCircle size={14} />, color: 'bg-yellow-600 hover:bg-yellow-700' },
        { label: 'Cancel', newStatus: 'cancelled', icon: <XCircle size={14} />, color: 'bg-red-600 hover:bg-red-700' },
      ],
      'in-progress': [
        { label: 'Complete', newStatus: 'completed', icon: <CheckCircle size={14} />, color: 'bg-green-600 hover:bg-green-700' },
      ],
      cancelled: [
        { label: 'Reschedule', newStatus: 'scheduled', icon: <CalendarDays size={14} />, color: 'bg-blue-600 hover:bg-blue-700' },
      ],
      'no-show': [
        { label: 'Reschedule', newStatus: 'scheduled', icon: <CalendarDays size={14} />, color: 'bg-blue-600 hover:bg-blue-700' },
      ],
      'follow-up': [
        { label: 'Reschedule', newStatus: 'scheduled', icon: <CalendarDays size={14} />, color: 'bg-blue-600 hover:bg-blue-700' },
      ],
    };
    return actions[status] || [];
  };

  // Calendar helpers
  const getDaysInMonth = (date: Date): Date[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: Date[] = [];
    // Pad from previous month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(new Date(year, month, -firstDay.getDay() + i + 1));
    }
    for (let d = 1; d <= lastDay.getDate(); d++) {
      days.push(new Date(year, month, d));
    }
    return days;
  };

  const getAppointmentsForDate = (date: Date): Appointment[] => {
    return filteredAppointments.filter(
      (a) => new Date(a.appointmentDate).toDateString() === date.toDateString()
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Appointments</h1>
        <div className="flex items-center gap-4">
          <div className="flex bg-gray-200 rounded-lg p-1">
            <button onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md text-sm flex items-center gap-1 ${viewMode === 'list' ? 'bg-white shadow font-medium' : 'text-gray-600'}`}>
              <List size={16} /> List
            </button>
            <button onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 rounded-md text-sm flex items-center gap-1 ${viewMode === 'calendar' ? 'bg-white shadow font-medium' : 'text-gray-600'}`}>
              <CalendarDays size={16} /> Calendar
            </button>
          </div>
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search appointments..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          {(user?.role === 'admin' || user?.role === 'receptionist' || user?.role === 'super-admin') && (
            <button
              onClick={() => { setEditingId(null); setFormData({ patientId: '', doctorId: '', appointmentDate: '', duration: 30, reason: '', notes: '', status: 'scheduled' }); setShowModal(true); }}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={20} />
              Book Appointment
            </button>
          )}
        </div>
      </div>

      {dateFilter && (
        <div className="mb-4 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
            Showing: {dateFilter === 'today' ? "Today's Appointments"
              : dateFilter === 'today-completed' ? "Completed Today"
              : dateFilter === 'today-remaining' ? "Remaining Today"
              : dateFilter === 'this-week' ? "Upcoming This Week" : dateFilter}
            <button onClick={() => { setDateFilter(''); navigate('/appointments', { replace: true }); }}
              className="ml-1 hover:text-purple-900"><X size={14} /></button>
          </span>
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading appointments...</div>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">{searchTerm ? 'No appointments match your search' : 'No appointments found'}</p>
        </div>
      ) : viewMode === 'calendar' ? (
        /* Calendar View */
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1))}
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">&lt;</button>
            <h2 className="text-lg font-semibold">
              {calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1))}
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">&gt;</button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-center text-sm font-medium text-gray-500 py-2">{d}</div>
            ))}
            {getDaysInMonth(calendarDate).map((date, i) => {
              const dayAppts = getAppointmentsForDate(date);
              const isCurrentMonth = date.getMonth() === calendarDate.getMonth();
              const isToday = date.toDateString() === new Date().toDateString();
              return (
                <div key={i} className={`min-h-[80px] border rounded p-1 ${isCurrentMonth ? 'bg-white' : 'bg-gray-50'} ${isToday ? 'border-blue-500 border-2' : 'border-gray-200'}`}>
                  <p className={`text-xs font-medium ${isCurrentMonth ? 'text-gray-700' : 'text-gray-400'}`}>{date.getDate()}</p>
                  {dayAppts.slice(0, 3).map((apt) => (
                    <div key={apt._id} className={`text-xs px-1 py-0.5 mt-0.5 rounded truncate cursor-pointer hover:opacity-80 ${getStatusBadge(apt.status)}`}
                      title={`${getPatientName(apt)} — ${apt.reason || 'No reason'}`}
                      onClick={() => setViewingAppointment(apt)}>
                      {new Date(apt.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {getPatientName(apt).split(' ')[0]}
                    </div>
                  ))}
                  {dayAppts.length > 3 && (
                    <p className="text-xs text-gray-500 mt-0.5">+{dayAppts.length - 3} more</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200">
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('appointmentId')}><span className="inline-flex items-center gap-1">ID <SortIcon field="appointmentId" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('patient')}><span className="inline-flex items-center gap-1">Patient <SortIcon field="patient" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('doctor')}><span className="inline-flex items-center gap-1">Doctor <SortIcon field="doctor" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('appointmentDate')}><span className="inline-flex items-center gap-1">Date & Time <SortIcon field="appointmentDate" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('duration')}><span className="inline-flex items-center gap-1">Duration <SortIcon field="duration" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('reason')}><span className="inline-flex items-center gap-1">Reason <SortIcon field="reason" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('status')}><span className="inline-flex items-center gap-1">Status <SortIcon field="status" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).map((appointment) => (
                <tr key={appointment._id} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setViewingAppointment(appointment)}>
                  <td className="px-6 py-4 text-sm text-gray-700 font-mono">{appointment.appointmentId}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{getPatientName(appointment)}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{getDoctorName(appointment)}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {new Date(appointment.appointmentDate).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">{appointment.duration} min</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{appointment.reason || '-'}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-wrap items-center gap-1">
                    {(user?.role === 'doctor' || user?.role === 'admin' || user?.role === 'receptionist') && (
                      <>
                        {getStatusActions(appointment.status).map((action) => (
                          <button key={action.newStatus}
                            onClick={() => handleStatusChange(appointment._id, action.newStatus)}
                            className={`${action.color} text-white px-2 py-1 rounded text-xs inline-flex items-center gap-1`}
                            title={action.label}>
                            {action.icon} {action.label}
                          </button>
                        ))}
                        <button onClick={() => handleEdit(appointment)}
                          className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-2 py-1 rounded text-xs inline-flex items-center gap-1" title="Edit">
                          <Edit size={14} /> Edit
                        </button>
                      </>
                    )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredAppointments.length}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={(val) => { setRowsPerPage(val); setCurrentPage(1); }}
          />
        </div>
      )}

      {/* Detail View Modal */}
      {viewingAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4" onClick={() => setViewingAppointment(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <Eye size={20} className="text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-800">Appointment Details</h2>
              </div>
              <button onClick={() => setViewingAppointment(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-mono">{viewingAppointment.appointmentId}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(viewingAppointment.status)}`}>
                  {viewingAppointment.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <User size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Patient</p>
                    <p className="text-sm font-medium text-gray-800">{getPatientName(viewingAppointment)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Stethoscope size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Doctor</p>
                    <p className="text-sm font-medium text-gray-800">{getDoctorName(viewingAppointment)}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Date & Time</p>
                    <p className="text-sm font-medium text-gray-800">
                      {new Date(viewingAppointment.appointmentDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(viewingAppointment.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Duration</p>
                    <p className="text-sm font-medium text-gray-800">{viewingAppointment.duration} minutes</p>
                  </div>
                </div>
              </div>

              {viewingAppointment.reason && (
                <div className="flex items-start gap-3">
                  <FileText size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Reason for Visit</p>
                    <p className="text-sm text-gray-800">{viewingAppointment.reason}</p>
                  </div>
                </div>
              )}

              {viewingAppointment.notes && (
                <div className="flex items-start gap-3">
                  <FileText size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Notes</p>
                    <p className="text-sm text-gray-800 whitespace-pre-wrap">{viewingAppointment.notes}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2 sticky bottom-0 bg-white">
              {(user?.role === 'doctor' || user?.role === 'admin' || user?.role === 'receptionist') && (
                <button onClick={() => { const apt = viewingAppointment; setViewingAppointment(null); handleEdit(apt); }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm inline-flex items-center gap-1">
                  <Edit size={14} /> Edit
                </button>
              )}
              <button onClick={() => setViewingAppointment(null)}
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
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-gray-800">
                {editingId ? 'Edit Appointment' : 'Book Appointment'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Doctor *</label>
                <select value={formData.doctorId}
                  onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required>
                  <option value="">Select Doctor</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      Dr. {d.firstName} {d.lastName}{d.specialization ? ` — ${d.specialization}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time *</label>
                <input type="datetime-local" value={formData.appointmentDate}
                  onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                <select value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={90}>1.5 hours</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Visit</label>
                <input type="text" value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g., Annual checkup, Follow-up, Consultation" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" rows={2} />
              </div>
              {editingId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="scheduled">Scheduled</option>
                    <option value="checked-in">Checked In</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="no-show">No-show</option>
                    <option value="follow-up">Follow-up</option>
                  </select>
                </div>
              )}
              <div className="flex gap-3 pt-4 border-t">
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
                  {editingId ? 'Update' : 'Book Appointment'}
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
    </div>
  );
};

export default AppointmentsPage;
