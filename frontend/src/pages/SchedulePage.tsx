import React, { useState, useEffect } from 'react';
import { scheduleService, authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Clock, Plus, X, Trash2, Edit } from 'lucide-react';

interface Schedule {
  _id: string; doctorId: any; dayOfWeek: number; startTime: string; endTime: string;
  slotDuration: number; isAvailable: boolean; breakStart: string; breakEnd: string;
  maxPatients: number; isBlocked: boolean; blockReason: string;
}
interface Doctor { _id: string; firstName: string; lastName: string; specialization?: string; }

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const defaultForm = {
  doctorId: '', dayOfWeek: '1', startTime: '09:00', endTime: '17:00',
  slotDuration: '30', breakStart: '12:00', breakEnd: '13:00', maxPatients: '20',
  isAvailable: true, isBlocked: false, blockReason: '',
};

const SchedulePage: React.FC = () => {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ ...defaultForm });

  useEffect(() => { fetchData(); }, []);

  // Auto-filter for doctors
  useEffect(() => {
    if (user?.role === 'doctor' && doctors.length > 0) {
      setSelectedDoctor(user.id);
    }
  }, [user, doctors]);

  const fetchData = async () => {
    try {
      const [schRes, docRes] = await Promise.all([scheduleService.getAll(), authService.getDoctors()]);
      setSchedules(schRes.data);
      setDoctors(docRes.data);
    } catch { } finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...defaultForm, doctorId: user?.role === 'doctor' ? user.id : '' });
    setShowModal(true);
  };

  const openEdit = (s: Schedule) => {
    setEditingId(s._id);
    setForm({
      doctorId: s.doctorId?._id || s.doctorId || '',
      dayOfWeek: String(s.dayOfWeek),
      startTime: s.startTime,
      endTime: s.endTime,
      slotDuration: String(s.slotDuration),
      breakStart: s.breakStart || '12:00',
      breakEnd: s.breakEnd || '13:00',
      maxPatients: String(s.maxPatients),
      isAvailable: s.isAvailable,
      isBlocked: s.isBlocked,
      blockReason: s.blockReason || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      doctorId: form.doctorId, dayOfWeek: parseInt(form.dayOfWeek),
      startTime: form.startTime, endTime: form.endTime,
      slotDuration: parseInt(form.slotDuration), maxPatients: parseInt(form.maxPatients),
      breakStart: form.breakStart, breakEnd: form.breakEnd,
      isAvailable: form.isAvailable, isBlocked: form.isBlocked, blockReason: form.blockReason,
    };
    try {
      if (editingId) {
        await scheduleService.update(editingId, payload);
      } else {
        await scheduleService.create(payload);
      }
      setShowModal(false);
      fetchData();
    } catch { }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this schedule entry?')) return;
    try { await scheduleService.delete(id); fetchData(); } catch { }
  };

  const filteredSchedules = selectedDoctor ? schedules.filter(s => (s.doctorId?._id || s.doctorId) === selectedDoctor) : schedules;
  const canManage = user?.role === 'admin' || user?.role === 'doctor';
  const isDoctor = user?.role === 'doctor';

  // Doctor can only edit/delete own schedules
  const canEditSchedule = (s: Schedule) => {
    if (user?.role === 'admin') return true;
    if (user?.role === 'doctor') return (s.doctorId?._id || s.doctorId) === user.id;
    return false;
  };

  if (loading) return <div className="p-8 text-center">Loading schedules...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Clock /> {isDoctor ? 'My Schedule' : 'Doctor Schedules'}
        </h1>
        <div className="flex items-center gap-3">
          {!isDoctor && (
            <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm">
              <option value="">All Doctors</option>
              {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.firstName} {d.lastName}</option>)}
            </select>
          )}
          {canManage && (
            <button onClick={openCreate}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm">
              <Plus size={18} /> Add Schedule
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {doctors.filter(d => !selectedDoctor || d._id === selectedDoctor).map(doctor => {
          const doctorSchedules = filteredSchedules.filter(s => (s.doctorId?._id || s.doctorId) === doctor._id).sort((a, b) => a.dayOfWeek - b.dayOfWeek);
          return (
            <div key={doctor._id} className="bg-white rounded-lg shadow p-4">
              <h3 className="font-semibold text-lg mb-1">Dr. {doctor.firstName} {doctor.lastName}</h3>
              {doctor.specialization && <p className="text-sm text-gray-500 mb-3">{doctor.specialization}</p>}
              {doctorSchedules.length === 0 ? (
                <p className="text-gray-400 text-sm">No schedule set</p>
              ) : (
                <div className="space-y-2">
                  {doctorSchedules.map(s => (
                    <div key={s._id} className={`flex justify-between items-center p-2 rounded text-sm ${s.isBlocked ? 'bg-red-50' : s.isAvailable ? 'bg-green-50' : 'bg-gray-50'}`}>
                      <div>
                        <span className="font-medium">{DAYS[s.dayOfWeek]}</span>
                        <span className="text-gray-600 ml-2">{s.startTime} - {s.endTime}</span>
                        {s.isBlocked && <span className="text-red-600 ml-1">(Blocked{s.blockReason ? `: ${s.blockReason}` : ''})</span>}
                      </div>
                      {canEditSchedule(s) && (
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(s)} className="text-blue-500 hover:text-blue-700 p-1" title="Edit">
                            <Edit size={14} />
                          </button>
                          <button onClick={() => handleDelete(s._id)} className="text-red-500 hover:text-red-700 p-1" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-gray-800">{editingId ? 'Edit Schedule' : 'Add Schedule'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Doctor *</label>
                {isDoctor ? (
                  <input type="text" value={`Dr. ${user?.firstName} ${user?.lastName}`} disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600" />
                ) : (
                  <select required value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.firstName} {d.lastName}</option>)}
                  </select>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Day *</label>
                  <select value={form.dayOfWeek} onChange={e => setForm({...form, dayOfWeek: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Slot Duration</label>
                  <select value={form.slotDuration} onChange={e => setForm({...form, slotDuration: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="15">15 min</option><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                  <input type="time" required value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
                  <input type="time" required value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Break Start</label>
                  <input type="time" value={form.breakStart} onChange={e => setForm({...form, breakStart: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Break End</label>
                  <input type="time" value={form.breakEnd} onChange={e => setForm({...form, breakEnd: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Patients</label>
                <input type="number" value={form.maxPatients} onChange={e => setForm({...form, maxPatients: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={form.isBlocked} onChange={e => setForm({...form, isBlocked: e.target.checked})}
                    className="rounded border-gray-300" />
                  Block this slot
                </label>
              </div>
              {form.isBlocked && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Block Reason</label>
                  <input type="text" value={form.blockReason} onChange={e => setForm({...form, blockReason: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g., Vacation, Conference" />
                </div>
              )}
              <div className="flex gap-3 pt-4 border-t">
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
                  {editingId ? 'Update' : 'Save'}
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

export default SchedulePage;
