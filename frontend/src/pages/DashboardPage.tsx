import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Users, Calendar, Activity, Banknote, Clock, CheckCircle, AlertTriangle, Stethoscope, X, CalendarRange, UserCheck, Pill, TestTube2, FileText, ArrowRight, Building2, UserCog, Mail, ShieldCheck } from 'lucide-react';
import { patientService, appointmentService, billingService, inventoryService, authService, prescriptionService, labResultService, clinicService } from '../services/api';
import { CURRENCY_SYMBOL } from '../config/locale';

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
  const [patientPrescriptions, setPatientPrescriptions] = useState<any[]>([]);
  const [patientInvoices, setPatientInvoices] = useState<any[]>([]);
  const [patientLabResults, setPatientLabResults] = useState<any[]>([]);
  const [superAdminStats, setSuperAdminStats] = useState<any>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const today = new Date().toDateString();

        if (user?.role === 'super-admin') {
          const res = await clinicService.getStats();
          setSuperAdminStats(res.data);
        } else if (user?.role === 'admin' || user?.role === 'receptionist' || user?.role === 'doctor') {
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
          const patRes = await patientService.getMe();
          const myPatient = patRes.data;
          if (myPatient) {
            const [apptRes, billRes, rxRes, labRes] = await Promise.all([
              appointmentService.getByPatient(myPatient._id),
              billingService.getByPatient(myPatient._id),
              prescriptionService.getByPatient(myPatient._id),
              labResultService.getByPatient(myPatient._id),
            ]);
            const sorted = [...apptRes.data].sort(
              (a: Appointment, b: Appointment) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()
            );
            setRecentAppointments(sorted);
            setPatientInvoices(billRes.data);
            setPatientPrescriptions(rxRes.data);
            setPatientLabResults(labRes.data);
          }
          try {
            const doctorsRes = await authService.getDoctors();
            setDoctors(doctorsRes.data);
          } catch { }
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

      {/* Super-Admin Dashboard */}
      {user?.role === 'super-admin' && superAdminStats && (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard icon={Building2} label="Total Clinics" value={superAdminStats.totalClinics} color="bg-blue-600"
              onClick={() => navigate('/clinics')} />
            <StatCard icon={UserCog} label="Total Staff" value={superAdminStats.totalStaff} color="bg-green-600"
              onClick={() => navigate('/staff')} />
            <StatCard icon={Users} label="Total Patients" value={superAdminStats.totalPatients} color="bg-purple-600" />
            <StatCard icon={Mail} label="Pending Invitations" value={superAdminStats.pendingInvitations} color="bg-orange-600" />
          </div>

          {/* Sub-stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck size={18} className="text-green-600" />
                <span className="text-sm text-gray-600">Active Clinics</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">{superAdminStats.activeClinics}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle size={18} className="text-red-500" />
                <span className="text-sm text-gray-600">Inactive Clinics</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">{superAdminStats.inactiveClinics}</p>
            </div>
          </div>

          {/* Clinic Health Table */}
          <div className="bg-white rounded-lg shadow-md mb-8">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-800">Clinic Health Overview</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Clinic</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">City</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Staff</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Patients</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {superAdminStats.clinicHealth?.map((clinic: any) => (
                    <tr key={clinic._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{clinic.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{clinic.city || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-800 text-center">{clinic.staffCount}</td>
                      <td className="px-6 py-4 text-sm text-gray-800 text-center">{clinic.patientCount}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${clinic.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {clinic.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{new Date(clinic.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Recent Clinics */}
            <div className="bg-white rounded-lg shadow-md">
              <div className="p-6 border-b">
                <h2 className="text-lg font-semibold text-gray-800">Recently Registered Clinics</h2>
                <p className="text-sm text-gray-500">Last 7 days</p>
              </div>
              <div className="p-6">
                {superAdminStats.recentClinics?.length > 0 ? (
                  <ul className="space-y-3">
                    {superAdminStats.recentClinics.map((c: any) => (
                      <li key={c._id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{c.name}</p>
                          <p className="text-xs text-gray-500">{c.city}</p>
                        </div>
                        <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400">No new clinics this week</p>
                )}
              </div>
            </div>

            {/* Recent Staff */}
            <div className="bg-white rounded-lg shadow-md">
              <div className="p-6 border-b">
                <h2 className="text-lg font-semibold text-gray-800">Recently Joined Staff</h2>
                <p className="text-sm text-gray-500">Last 7 days</p>
              </div>
              <div className="p-6">
                {superAdminStats.recentStaff?.length > 0 ? (
                  <ul className="space-y-3">
                    {superAdminStats.recentStaff.map((s: any) => (
                      <li key={s._id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{s.firstName} {s.lastName}</p>
                          <p className="text-xs text-gray-500">{s.email} — {s.role}</p>
                          {s.clinicNames?.length > 0 && (
                            <p className="text-xs text-blue-500">{s.clinicNames.join(', ')}</p>
                          )}
                        </div>
                        <span className="text-xs text-gray-400">{new Date(s.createdAt).toLocaleDateString()}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400">No new staff this week</p>
                )}
              </div>
            </div>
          </div>

          {/* Patients Per Clinic */}
          <div className="bg-white rounded-lg shadow-md mb-8">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-800">Patients Per Clinic</h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {superAdminStats.patientsPerClinic?.map((c: any) => {
                  const maxCount = Math.max(...superAdminStats.patientsPerClinic.map((x: any) => x.patientCount), 1);
                  const pct = (c.patientCount / maxCount) * 100;
                  return (
                    <div key={c.clinicId}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700">{c.name}</span>
                        <span className="text-gray-500">{c.patientCount} patients</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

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

      {/* Patient Dashboard */}
      {user?.role === 'patient' && !loading && (
        <div className="space-y-6">
          {/* Hero Banner: Next Appointment + Overdue Alert */}
          {(() => {
            const now = new Date();
            const nextAppt = [...recentAppointments]
              .filter(a => new Date(a.appointmentDate) >= now && a.status === 'scheduled')
              .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())[0];
            const hasOverdue = patientInvoices.some((i: any) => i.status === 'overdue');
            const daysUntil = nextAppt
              ? (() => {
                  const apptDate = new Date(nextAppt.appointmentDate);
                  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                  const apptMidnight = new Date(apptDate.getFullYear(), apptDate.getMonth(), apptDate.getDate());
                  return Math.round((apptMidnight.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24));
                })()
              : null;
            return (
              <>
                {nextAppt && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-4">
                    <div className="p-3 bg-blue-600 rounded-lg shrink-0">
                      <Calendar size={22} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-blue-800 font-semibold text-base">
                        {daysUntil === 0
                          ? 'You have an appointment today!'
                          : daysUntil === 1
                          ? 'Your next appointment is tomorrow'
                          : `Your next appointment is in ${daysUntil} days`}
                      </p>
                      <p className="text-blue-600 text-sm mt-1">
                        {new Date(nextAppt.appointmentDate).toLocaleString([], {
                          weekday: 'long', month: 'long', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                        {nextAppt.reason ? ` — ${nextAppt.reason}` : ''}
                      </p>
                    </div>
                    <button
                      onClick={() => navigate('/portal?tab=appointments')}
                      className="text-blue-600 hover:text-blue-800 transition shrink-0">
                      <ArrowRight size={20} />
                    </button>
                  </div>
                )}
                {hasOverdue && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-4">
                    <div className="p-3 bg-red-500 rounded-lg shrink-0">
                      <AlertTriangle size={22} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-red-800 font-semibold text-base">You have an overdue balance</p>
                      <p className="text-red-600 text-sm mt-1">Please review your billing to avoid service interruptions.</p>
                    </div>
                    <button
                      onClick={() => navigate('/portal?tab=billing')}
                      className="text-red-600 hover:text-red-800 transition shrink-0">
                      <ArrowRight size={20} />
                    </button>
                  </div>
                )}
              </>
            );
          })()}

          {/* 4 Summary Stat Cards */}
          {(() => {
            const now = new Date();
            const nextAppt = [...recentAppointments]
              .filter(a => new Date(a.appointmentDate) >= now && a.status === 'scheduled')
              .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())[0];
            const activePrescriptions = patientPrescriptions.filter((p: any) => p.status === 'active').length;
            const pendingLabs = patientLabResults.filter((l: any) => l.status === 'pending' || l.status === 'ordered').length;
            const outstanding = patientInvoices
              .filter((i: any) => i.status !== 'paid' && i.status !== 'cancelled')
              .reduce((sum: number, i: any) => sum + ((i.totalAmount || 0) - (i.amountPaid || 0)), 0);
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div
                  onClick={() => navigate('/portal?tab=appointments')}
                  className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition">
                  <div className="p-3 rounded-lg bg-blue-600 shrink-0">
                    <Calendar size={22} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-gray-500 text-xs">Next Appointment</p>
                    <p className="text-sm font-bold text-gray-800 truncate">
                      {nextAppt
                        ? new Date(nextAppt.appointmentDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                        : 'None scheduled'}
                    </p>
                  </div>
                </div>
                <div
                  onClick={() => navigate('/portal?tab=prescriptions')}
                  className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition">
                  <div className="p-3 rounded-lg bg-green-600 shrink-0">
                    <Pill size={22} className="text-white" />
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Active Prescriptions</p>
                    <p className="text-2xl font-bold text-gray-800">{activePrescriptions}</p>
                  </div>
                </div>
                <div
                  onClick={() => navigate('/portal?tab=lab-results')}
                  className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition">
                  <div className="p-3 rounded-lg bg-purple-600 shrink-0">
                    <TestTube2 size={22} className="text-white" />
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Pending Lab Results</p>
                    <p className="text-2xl font-bold text-gray-800">{pendingLabs}</p>
                  </div>
                </div>
                <div
                  onClick={() => navigate('/portal?tab=billing')}
                  className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition">
                  <div className="p-3 rounded-lg bg-amber-500 shrink-0">
                    <Banknote size={22} className="text-white" />
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Outstanding Balance</p>
                    <p className="text-xl font-bold text-gray-800">{CURRENCY_SYMBOL}{outstanding.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Two-column: Upcoming Appointments + Recent Prescriptions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upcoming Appointments */}
            <div className="bg-white rounded-xl shadow-md">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar size={18} className="text-blue-600" />
                  <h2 className="font-semibold text-gray-800">Upcoming Appointments</h2>
                </div>
                <button onClick={() => navigate('/portal?tab=appointments')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                  View All <ArrowRight size={12} />
                </button>
              </div>
              <div className="p-4 space-y-3">
                {(() => {
                  const now = new Date();
                  const upcoming = [...recentAppointments]
                    .filter(a => new Date(a.appointmentDate) >= now && a.status === 'scheduled')
                    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
                    .slice(0, 3);
                  if (upcoming.length === 0) return (
                    <p className="text-gray-400 text-sm text-center py-6">No upcoming appointments.</p>
                  );
                  return upcoming.map(a => (
                    <div key={a._id} className="flex items-start justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {new Date(a.appointmentDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                          {' · '}
                          {new Date(a.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{a.reason || 'No reason specified'}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 shrink-0 ml-2">
                        {a.status}
                      </span>
                    </div>
                  ));
                })()}
              </div>
            </div>

            {/* Recent Prescriptions */}
            <div className="bg-white rounded-xl shadow-md">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pill size={18} className="text-green-600" />
                  <h2 className="font-semibold text-gray-800">Recent Prescriptions</h2>
                </div>
                <button onClick={() => navigate('/portal?tab=prescriptions')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                  View All <ArrowRight size={12} />
                </button>
              </div>
              <div className="p-4 space-y-3">
                {patientPrescriptions.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">No prescriptions found.</p>
                ) : [...patientPrescriptions]
                    .sort((a: any, b: any) => new Date(b.prescribedDate).getTime() - new Date(a.prescribedDate).getTime())
                    .slice(0, 3)
                    .map((rx: any) => (
                  <div key={rx._id} className="flex items-start justify-between p-3 bg-green-50 rounded-lg">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {rx.medications?.[0]?.name || rx.prescriptionId}
                        {rx.medications?.length > 1 ? ` +${rx.medications.length - 1} more` : ''}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {rx.medications?.[0] ? `${rx.medications[0].dosage} · ${rx.medications[0].frequency}` : ''}
                      </p>
                      <p className="text-xs text-gray-400">{new Date(rx.prescribedDate).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ml-2 ${
                      rx.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {rx.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md p-5">
            <h2 className="font-semibold text-gray-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => navigate('/portal?tab=records')}
                className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition text-left">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">My Medical Records</p>
                  <p className="text-xs text-gray-500">View visit history & diagnoses</p>
                </div>
              </button>
              <button
                onClick={() => navigate('/portal?tab=lab-results')}
                className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-purple-400 hover:bg-purple-50 transition text-left">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TestTube2 size={18} className="text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">Lab Results</p>
                  <p className="text-xs text-gray-500">View test results & history</p>
                </div>
              </button>
              <button
                onClick={() => navigate('/portal?tab=billing')}
                className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-amber-400 hover:bg-amber-50 transition text-left">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Banknote size={18} className="text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">Billing & Invoices</p>
                  <p className="text-xs text-gray-500">View invoices & payment history</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {recentAppointments.length > 0 && user?.role !== 'patient' && (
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
