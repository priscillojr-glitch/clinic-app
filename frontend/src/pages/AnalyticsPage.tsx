import React, { useState, useEffect } from 'react';
import { analyticsService } from '../services/api';
import { BarChart3, TrendingUp, Users, Calendar, Banknote, Activity } from 'lucide-react';
import { CURRENCY_SYMBOL } from '../config/locale';

interface AnalyticsData {
  overview: {
    totalPatients: number; newPatientsThisMonth: number;
    totalAppointments: number; scheduledAppointments: number;
    completedAppointments: number; cancelledAppointments: number;
    monthlyAppointments: number; totalRevenue: number;
    monthlyRevenue: number; pendingAmount: number;
  };
  charts: {
    genderDistribution: Record<string, number>;
    appointmentsByStatus: Record<string, number>;
    revenueByMonth: Array<{ month: string; revenue: number }>;
    appointmentsPerDay: Array<{ day: string; count: number }>;
  };
}

const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await analyticsService.getOverview();
        setData(res.data);
      } catch { } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-8 text-center">Loading analytics...</div>;
  if (!data) return <div className="p-8 text-center text-red-500">Failed to load analytics data.</div>;

  const { overview, charts } = data;

  const statCards = [
    { label: 'Total Patients', value: overview.totalPatients, sub: `+${overview.newPatientsThisMonth} this month`, icon: Users, color: 'blue' },
    { label: 'Total Appointments', value: overview.totalAppointments, sub: `${overview.monthlyAppointments} this month`, icon: Calendar, color: 'green' },
    { label: 'Completed', value: overview.completedAppointments, sub: `${overview.scheduledAppointments} scheduled`, icon: Activity, color: 'purple' },
    { label: 'Total Revenue', value: `${CURRENCY_SYMBOL}${overview.totalRevenue.toLocaleString()}`, sub: `${CURRENCY_SYMBOL}${overview.monthlyRevenue.toLocaleString()} this month`, icon: Banknote, color: 'orange' },
    { label: 'Pending Amount', value: `${CURRENCY_SYMBOL}${overview.pendingAmount.toLocaleString()}`, sub: `${overview.cancelledAppointments} cancelled`, icon: TrendingUp, color: 'red' },
  ];

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600', green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600', orange: 'bg-orange-100 text-orange-600',
    red: 'bg-red-100 text-red-600',
  };

  const maxRevenue = Math.max(...charts.revenueByMonth.map(r => r.revenue), 1);
  const maxApptDay = Math.max(...charts.appointmentsPerDay.map(a => a.count), 1);

  const statusColorMap: Record<string, string> = {
    scheduled: 'bg-blue-500', completed: 'bg-green-500', cancelled: 'bg-red-500',
    'no-show': 'bg-gray-500', 'checked-in': 'bg-yellow-500', 'in-progress': 'bg-purple-500',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-6"><BarChart3 />Analytics & Reports</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${colorMap[card.color]}`}><card.icon size={20} /></div>
              <div>
                <p className="text-2xl font-bold">{card.value}</p>
                <p className="text-xs text-gray-500">{card.label}</p>
                <p className="text-xs text-gray-400">{card.sub}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Month Bar Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4">Revenue by Month</h3>
          <div className="flex items-end gap-2 h-48">
            {charts.revenueByMonth.map((r, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <span className="text-xs text-gray-500 mb-1">{CURRENCY_SYMBOL}{r.revenue}</span>
                <div className="w-full bg-blue-500 rounded-t" style={{ height: `${(r.revenue / maxRevenue) * 100}%`, minHeight: r.revenue > 0 ? '4px' : '0' }} />
                <span className="text-xs text-gray-500 mt-1">{r.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Appointments per Day */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4">Appointments (Last 7 Days)</h3>
          <div className="flex items-end gap-2 h-48">
            {charts.appointmentsPerDay.map((a, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <span className="text-xs text-gray-500 mb-1">{a.count}</span>
                <div className="w-full bg-green-500 rounded-t" style={{ height: `${(a.count / maxApptDay) * 100}%`, minHeight: a.count > 0 ? '4px' : '0' }} />
                <span className="text-xs text-gray-500 mt-1">{a.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Appointment Status Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4">Appointments by Status</h3>
          <div className="space-y-3">
            {Object.entries(charts.appointmentsByStatus).map(([status, count]) => {
              const total = Object.values(charts.appointmentsByStatus).reduce((a, b) => a + b, 0);
              const pct = total > 0 ? ((count / total) * 100).toFixed(1) : '0';
              return (
                <div key={status}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="capitalize">{status}</span>
                    <span>{count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className={`h-2 rounded-full ${statusColorMap[status] || 'bg-gray-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gender Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4">Patient Gender Distribution</h3>
          <div className="space-y-3">
            {Object.entries(charts.genderDistribution).map(([gender, count]) => {
              const total = Object.values(charts.genderDistribution).reduce((a, b) => a + b, 0);
              const pct = total > 0 ? ((count / total) * 100).toFixed(1) : '0';
              const colors: Record<string, string> = { male: 'bg-blue-500', female: 'bg-pink-500', other: 'bg-purple-500' };
              return (
                <div key={gender}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="capitalize">{gender}</span>
                    <span>{count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className={`h-2 rounded-full ${colors[gender] || 'bg-gray-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
