import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Users, Calendar, Activity, Banknote, Clock, CheckCircle, AlertTriangle, Stethoscope, X, CalendarRange, UserCheck } from 'lucide-react';
import { patientService, appointmentService, billingService, inventoryService, authService } from '../services/api';

import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  color: string;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ icon: Icon, label, value, color, onClick }) => (
  <div onClick={onClick}
    className={`bg-white rounded-lg shadow-md p-6 flex items-center gap-4 transition ${onClick ? 'cursor-pointer hover:shadow-lg hover:scale-[1.02]' : ''}`}>
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-gray-600 text-sm">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

interface Stats {
  patients: number;
  appointments: number;
  todayAppointments: number;
  pendingBilling: number;
}

interface Appointment {
  _id: string;
  appointmentId: string;
  appointmentDate: string;
  status: string;
  reason?: string;
  patientId?: any;
  doctorId?: any;
}

interface LowStockItem {
  _id: string;
  name: string;
  quantity: number;
  minStockLevel: number;
  category: string;
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    patients: 0,
    appointments: 0,
    todayAppointments: 0,
    pendingBilling: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [myUpcoming, setMyUpcoming] = useState<Appointment[]>([]);
  const [todayCheckins, setTodayCheckins] = useState<Appointment[]>([]);
  const [lowStockItems, setLowStockItems] = useState<LowStockItem[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [completedToday, setCompletedToday] = useState(0);
  const [upcomingThisWeek, setUpcomingThisWeek] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const today = new Date().toDateString();

        if (user?.role === 'admin' || user?.role === 'receptionist' || user?.role === 'doctor') {
          const patientsRes = await patientService.getAll();
          setPatients(patientsRes.data);
          setStats((prev) => ({ ...prev, patients: patientsRes.data.length }));

          try {
            const doctorsRes = await authService.getDoctors();
            setDoctors(doctorsRes.data);
          } catch { /* doctors may not load for some roles */ }

          let appointments: any;
          if (user?.role === 'doctor') {
            appointments = await appointmentService.getByDoctor(user.id);
          } else {
            appointments = await appointmentService.getAll();
          }
          const todayAppts = appointments.data.filter(
            (a: Appointment) => new Date(a.appointmentDate).toDateString() === today &&
              a.status !== 'cancelled' && a.status !== 'no-show'
          );
          const todayCount = todayAppts.length;
          const completedCount = todayAppts.filter(
            (a: Appointment) => a.status === 'completed'
          ).length;
          setCompletedToday(completedCount);
          setStats((prev) => ({ ...prev, appointments: appointments.data.length, todayAppointments: todayCount }));
          const sorted = [...appointments.data].sort(
            (a: Appointment, b: Appointment) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()
          );
          setRecentAppointments(sorted.slice(0, 5));

          // Doctor: upcoming appointments
          if (user?.role === 'doctor') {
            const now = new Date();
            const upcoming = appointments.data
              .filter((a: Appointment) => new Date(a.appointmentDate) >= now && a.status === 'scheduled')
              .sort((a: Appointment, b: Appointment) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
              .slice(0, 5);
            setMyUpcoming(upcoming);

            // Upcoming this week (rest of the week from now)
            const endOfWeek = new Date(now);
            endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
            endOfWeek.setHours(23, 59, 59, 999);
            const weekCount = appointments.data.filter(
              (a: Appointment) => {
                const d = new Date(a.appointmentDate);
                return d >= now && d <= endOfWeek && a.status !== 'cancelled' && a.status !== 'no-show';
              }
            ).length;
            setUpcomingThisWeek(weekCount);
          }

          // Receptionist: today's check-ins
          if (user?.role === 'receptionist' || user?.role === 'admin') {
            const checkins = appointments.data.filter(
              (a: Appointment) => new Date(a.appointmentDate).toDateString() === today &&
                (a.status === 'scheduled' || a.status === 'checked-in')
            );
            setTodayCheckins(checkins);
          }

          if (user?.role !== 'doctor') {
            try {
              const invoices = await billingService.getAll();
              const pending = invoices.data.filter(
                (inv: any) => inv.status === 'pending' || inv.status === 'partially-paid' || inv.status === 'overdue'
              ).length;
              setStats((prev) => ({ ...prev, pendingBilling: pending }));
            } catch {
              // billing access may be restricted
            }
          }

          // Admin: low stock alerts
          if (user?.role === 'admin') {
            try {
              const inv = await inventoryService.getAll();
              const low = inv.data.filter((item: LowStockItem) => item.quantity <= item.minStockLevel);
              setLowStockItems(low.slice(0, 5));
            } catch {
              // inventory may not be available
            }
          }
        } else if (user?.role === 'patient') {
          const appointments = await appointmentService.getByPatient(user.id);
          try {
            const doctorsRes = await authService.getDoctors();
            setDoctors(doctorsRes.data);
          } catch { }
          const sorted = [...appointments.data].sort(
            (a: Appointment, b: Appointment) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()
          );
          setRecentAppointments(sorted.slice(0, 5));
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-gray-600 mt-2">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Stats Section */}
      {(user?.role === 'admin' || user?.role === 'receptionist') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={Users} label="Total Patients" value={stats.patients} color="bg-blue-600"
            onClick={() => navigate('/patients')} />
          <StatCard icon={Calendar} label="Total Appointments" value={stats.appointments} color="bg-green-600"
            onClick={() => navigate('/appointments')} />
          <StatCard icon={Activity} label="Today's Appointments" value={stats.todayAppointments} color="bg-purple-600"
            onClick={() => navigate('/appointments?filter=today')} />
          <StatCard icon={Banknote} label="Pending Invoices" value={stats.pendingBilling} color="bg-orange-600"
            onClick={() => navigate('/billing')} />
        </div>
      )}

      {user?.role === 'doctor' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={Calendar} label="My Appointments" value={stats.appointments} color="bg-green-600"
            onClick={() => navigate('/appointments')} />
          <StatCard icon={Activity} label="Today's Appointments" value={stats.todayAppointments} color="bg-purple-600"
            onClick={() => navigate('/appointments?filter=today')} />
          <StatCard icon={UserCheck} label="Patients Seen Today" value={completedToday} color="bg-teal-600"
            onClick={() => navigate('/appointments?filter=today-completed')} />
          <StatCard icon={CalendarRange} label="Upcoming This Week" value={upcomingThisWeek} color="bg-indigo-600"
            onClick={() => navigate('/appointments?filter=this-week')} />
        </div>
      )}

      {/* Recent Activity */}
      {recentAppointments.length > 0 && (
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
            <Activity size={20} className="text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800">Recent Appointments</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">ID</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Reason</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appointment) => (
                  <tr key={appointment._id} className="border-b border-gray-100 hover:bg-blue-50 cursor-pointer transition"
                    onClick={() => setSelectedAppointment(appointment)}>
                    <td className="px-6 py-4 text-sm text-gray-700">{appointment.appointmentId}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {new Date(appointment.appointmentDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          appointment.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : appointment.status === 'cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{appointment.reason || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Doctor: Upcoming Appointments Widget */}
      {user?.role === 'doctor' && myUpcoming.length > 0 && (
        <div className="bg-white rounded-lg shadow-md mt-6">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
            <Stethoscope size={20} className="text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-800">My Upcoming Appointments</h2>
          </div>
          <div className="p-4 space-y-3">
            {myUpcoming.map((apt) => (
              <div key={apt._id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">
                    {(() => { const p = patients.find((p: any) => p._id === (apt.patientId?._id || apt.patientId)); return p ? `${p.firstName} ${p.lastName}` : apt.patientId?.firstName ? `${apt.patientId.firstName} ${apt.patientId.lastName}` : apt.appointmentId; })()}
                  </p>
                  <p className="text-sm text-gray-500">{apt.reason || 'No reason specified'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-purple-700">
                    {new Date(apt.appointmentDate).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(apt.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Doctor: Completed Today */}
      {user?.role === 'doctor' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div onClick={() => navigate('/appointments?filter=today-completed')}
            className="bg-white rounded-lg shadow-md p-6 flex items-center gap-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition">
            <div className="p-3 rounded-lg bg-green-600">
              <CheckCircle size={24} className="text-white" />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Completed Today</p>
              <p className="text-2xl font-bold text-gray-800">{completedToday}</p>
            </div>
          </div>
          <div onClick={() => navigate('/appointments?filter=today-remaining')}
            className="bg-white rounded-lg shadow-md p-6 flex items-center gap-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition">
            <div className="p-3 rounded-lg bg-blue-600">
              <Clock size={24} className="text-white" />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Remaining Today</p>
              <p className="text-2xl font-bold text-gray-800">{stats.todayAppointments - completedToday}</p>
            </div>
          </div>
        </div>
      )}

      {/* Receptionist: Today's Check-in Queue */}
      {(user?.role === 'receptionist' || user?.role === 'admin') && todayCheckins.length > 0 && (
        <div className="bg-white rounded-lg shadow-md mt-6">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
            <Clock size={20} className="text-green-600" />
            <h2 className="text-lg font-semibold text-gray-800">Today's Check-in Queue ({todayCheckins.length})</h2>
          </div>
          <div className="p-4 space-y-3">
            {todayCheckins.map((apt) => (
              <div key={apt._id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">
                    {(() => { const p = patients.find((p: any) => p._id === (apt.patientId?._id || apt.patientId)); return p ? `${p.firstName} ${p.lastName}` : apt.patientId?.firstName ? `${apt.patientId.firstName} ${apt.patientId.lastName}` : apt.appointmentId; })()}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(apt.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {' — '}{apt.reason || 'No reason'}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  apt.status === 'checked-in' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin: Low Stock Alerts */}
      {user?.role === 'admin' && lowStockItems.length > 0 && (
        <div className="bg-white rounded-lg shadow-md mt-6">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
            <AlertTriangle size={20} className="text-orange-600" />
            <h2 className="text-lg font-semibold text-gray-800">Low Stock Alerts</h2>
          </div>
          <div className="p-4 space-y-3">
            {lowStockItems.map((item) => (
              <div key={item._id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{item.name}</p>
                  <p className="text-sm text-gray-500 capitalize">{item.category}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-red-600">{item.quantity} remaining</p>
                  <p className="text-xs text-gray-500">Min: {item.minStockLevel}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Appointment Detail Popup */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">Appointment Details</h2>
              <button onClick={() => setSelectedAppointment(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Appointment ID</p>
                  <p className="text-sm font-medium text-gray-800">{selectedAppointment.appointmentId}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    selectedAppointment.status === 'completed' ? 'bg-green-100 text-green-700'
                    : selectedAppointment.status === 'cancelled' ? 'bg-red-100 text-red-700'
                    : selectedAppointment.status === 'checked-in' ? 'bg-cyan-100 text-cyan-700'
                    : selectedAppointment.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-blue-100 text-blue-700'
                  }`}>
                    {selectedAppointment.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Patient</p>
                  <p className="text-sm font-medium text-gray-800">
                    {(() => { const pid = selectedAppointment.patientId?._id || selectedAppointment.patientId; const p = patients.find((p: any) => p._id === pid); return p ? `${p.firstName} ${p.lastName}` : selectedAppointment.patientId?.firstName ? `${selectedAppointment.patientId.firstName} ${selectedAppointment.patientId.lastName}` : '-'; })()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Doctor</p>
                  <p className="text-sm font-medium text-gray-800">
                    {(() => { const did = selectedAppointment.doctorId?._id || selectedAppointment.doctorId; const d = doctors.find((d: any) => d._id === did); return d ? `Dr. ${d.firstName} ${d.lastName}` : selectedAppointment.doctorId?.firstName ? `Dr. ${selectedAppointment.doctorId.firstName} ${selectedAppointment.doctorId.lastName}` : '-'; })()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Date & Time</p>
                  <p className="text-sm font-medium text-gray-800">
                    {new Date(selectedAppointment.appointmentDate).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Reason</p>
                  <p className="text-sm text-gray-800">{selectedAppointment.reason || '-'}</p>
                </div>
              </div>
              <div className="pt-4 border-t flex justify-end gap-3">
                <button onClick={() => { setSelectedAppointment(null); navigate('/appointments'); }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm">
                  View All Appointments
                </button>
                <button onClick={() => setSelectedAppointment(null)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading dashboard...</div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
