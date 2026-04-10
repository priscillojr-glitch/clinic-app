import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, Calendar, Activity, DollarSign } from 'lucide-react';
import { patientService, appointmentService, billingService } from '../services/api';

import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-lg shadow-md p-6 flex items-center gap-4">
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
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    patients: 0,
    appointments: 0,
    todayAppointments: 0,
    pendingBilling: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user?.role === 'admin' || user?.role === 'receptionist' || user?.role === 'doctor') {
          const patients = await patientService.getAll();
          setStats((prev) => ({ ...prev, patients: patients.data.length }));

          const appointments = await appointmentService.getAll();
          const today = new Date().toDateString();
          const todayCount = appointments.data.filter(
            (a: Appointment) => new Date(a.appointmentDate).toDateString() === today && a.status === 'scheduled'
          ).length;
          setStats((prev) => ({ ...prev, appointments: appointments.data.length, todayAppointments: todayCount }));
          setRecentAppointments(appointments.data.slice(0, 5));

          try {
            const invoices = await billingService.getAll();
            const pending = invoices.data.filter(
              (inv: any) => inv.status === 'pending' || inv.status === 'partially-paid' || inv.status === 'overdue'
            ).length;
            setStats((prev) => ({ ...prev, pendingBilling: pending }));
          } catch {
            // billing access may be restricted for doctors
          }
        } else if (user?.role === 'patient') {
          const appointments = await appointmentService.getByPatient(user.id);
          setRecentAppointments(appointments.data.slice(0, 5));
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
      {(user?.role === 'admin' || user?.role === 'receptionist' || user?.role === 'doctor') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={Users} label="Total Patients" value={stats.patients} color="bg-blue-600" />
          <StatCard icon={Calendar} label="Total Appointments" value={stats.appointments} color="bg-green-600" />
          <StatCard icon={Activity} label="Today's Appointments" value={stats.todayAppointments} color="bg-purple-600" />
          <StatCard icon={DollarSign} label="Pending Invoices" value={stats.pendingBilling} color="bg-orange-600" />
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
                  <tr key={appointment._id} className="border-b border-gray-100 hover:bg-gray-50">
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

      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading dashboard...</div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
