import React, { useState, useEffect } from 'react';
import { scheduleService, authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Clock, Plus, X, Trash2 } from 'lucide-react';

interface Schedule {
  _id: string; doctorId: any; dayOfWeek: number; startTime: string; endTime: string;
  slotDuration: number; isAvailable: boolean; breakStart: string; breakEnd: string;
  maxPatients: number; isBlocked: boolean; blockReason: string;
}
interface Doctor { _id: string; firstName: string; lastName: string; specialization?: string; }

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const SchedulePage: React.FC = () => {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    doctorId: '', dayOfWeek: '1', startTime: '09:00', endTime: '17:00',
    slotDuration: '30', breakStart: '12:00', breakEnd: '13:00', maxPatients: '20',
    isAvailable: true, isBlocked: false, blockReason: '',
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [schRes, docRes] = await Promise.all([scheduleService.getAll(), authService.getDoctors()]);
      setSchedules(schRes.data);
      setDoctors(docRes.data);
    } catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await scheduleService.create({
        doctorId: form.doctorId, dayOfWeek: parseInt(form.dayOfWeek),
        startTime: form.startTime, endTime: form.endTime,
        slotDuration: parseInt(form.slotDuration), maxPatients: parseInt(form.maxPatients),
        breakStart: form.breakStart, breakEnd: form.breakEnd,
        isAvailable: form.isAvailable, isBlocked: form.isBlocked, blockReason: form.blockReason,
      });
      setShowModal(false); fetchData();
    } catch { }
  };

  const handleDelete = async (id: string) => {
    try { await scheduleService.delete(id); fetchData(); } catch { }
  };

  const getDoctorName = (id: string) => { const d = doctors.find(d => d._id === id); return d ? `Dr. ${d.firstName} ${d.lastName}` : id; };

  const filteredSchedules = selectedDoctor ? schedules.filter(s => (s.doctorId?._id || s.doctorId) === selectedDoctor) : schedules;
  const canManage = user?.role === 'admin' || user?.role === 'doctor';

  if (loading) return <div className="p-8 text-center">Loading schedules...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Clock />Doctor Schedules</h1>
        {canManage && (
          <button onClick={() => { setForm({ ...form, doctorId: user?.role === 'doctor' ? (user as any).id || '' : '' }); setShowModal(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <Plus size={20} />Add Schedule
          </button>
        )}
      </div>

      <div className="mb-4">
        <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)} className="border rounded-lg p-2">
          <option value="">All Doctors</option>
          {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.firstName} {d.lastName}</option>)}
        </select>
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
                      {canManage && <button onClick={() => handleDelete(s._id)} className="text-red-500 hover:text-red-700"><Trash2 size={14} /></button>}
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
          <div className="bg-white rounded-lg w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Add Schedule</h2>
              <button onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Doctor *</label>
                <select required value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})} className="w-full border rounded-lg p-2">
                  <option value="">Select Doctor</option>
                  {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.firstName} {d.lastName}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Day *</label>
                  <select value={form.dayOfWeek} onChange={e => setForm({...form, dayOfWeek: e.target.value})} className="w-full border rounded-lg p-2">
                    {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Slot Duration (min)</label>
                  <select value={form.slotDuration} onChange={e => setForm({...form, slotDuration: e.target.value})} className="w-full border rounded-lg p-2">
                    <option value="15">15 min</option><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time *</label>
                  <input type="time" required value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Time *</label>
                  <input type="time" required value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Break Start</label>
                  <input type="time" value={form.breakStart} onChange={e => setForm({...form, breakStart: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Break End</label>
                  <input type="time" value={form.breakEnd} onChange={e => setForm({...form, breakEnd: e.target.value})} className="w-full border rounded-lg p-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Max Patients</label>
                <input type="number" value={form.maxPatients} onChange={e => setForm({...form, maxPatients: e.target.value})} className="w-full border rounded-lg p-2" />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">Save</button>
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulePage;
