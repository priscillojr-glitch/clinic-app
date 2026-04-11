import { Router, Request, Response } from 'express';
import { apiCall } from '../utils/apiClient';

const router = Router();
const PATIENT_SERVICE = process.env.PATIENT_SERVICE_URL;
const APPOINTMENT_SERVICE = process.env.APPOINTMENT_SERVICE_URL;
const BILLING_SERVICE = process.env.BILLING_SERVICE_URL;

router.get('/', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];

  try {
    const [patientsRes, appointmentsRes, billingRes] = await Promise.all([
      apiCall('GET', `${PATIENT_SERVICE}/api/patients`, null, token),
      apiCall('GET', `${APPOINTMENT_SERVICE}/api/appointments`, null, token),
      apiCall('GET', `${BILLING_SERVICE}/api/billing`, null, token),
    ]);

    const patients = patientsRes.data || [];
    const appointments = appointmentsRes.data || [];
    const invoices = billingRes.data || [];

    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    // Appointment stats
    const totalAppointments = appointments.length;
    const completedAppointments = appointments.filter((a: any) => a.status === 'completed').length;
    const cancelledAppointments = appointments.filter((a: any) => a.status === 'cancelled').length;
    const scheduledAppointments = appointments.filter((a: any) => a.status === 'scheduled').length;
    
    const monthlyAppointments = appointments.filter((a: any) => {
      const d = new Date(a.appointmentDate);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    });

    // Billing stats
    const totalRevenue = invoices.reduce((sum: number, inv: any) => sum + (inv.amountPaid || 0), 0);
    const pendingAmount = invoices.reduce((sum: number, inv: any) => {
      if (inv.status !== 'paid' && inv.status !== 'cancelled') {
        return sum + ((inv.totalAmount || 0) - (inv.amountPaid || 0));
      }
      return sum;
    }, 0);
    const monthlyRevenue = invoices
      .filter((inv: any) => {
        const d = new Date(inv.paymentDate || inv.createdAt);
        return d.getMonth() === thisMonth && d.getFullYear() === thisYear && inv.amountPaid > 0;
      })
      .reduce((sum: number, inv: any) => sum + (inv.amountPaid || 0), 0);

    // Patient stats
    const totalPatients = patients.length;
    const newPatientsThisMonth = patients.filter((p: any) => {
      const d = new Date(p.createdAt);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    }).length;

    // Gender distribution
    const genderDist: Record<string, number> = {};
    patients.forEach((p: any) => {
      const g = p.gender || 'unknown';
      genderDist[g] = (genderDist[g] || 0) + 1;
    });

    // Appointments by status
    const appointmentsByStatus: Record<string, number> = {};
    appointments.forEach((a: any) => {
      appointmentsByStatus[a.status] = (appointmentsByStatus[a.status] || 0) + 1;
    });

    // Revenue by month (last 6 months)
    const revenueByMonth: Array<{ month: string; revenue: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(thisYear, thisMonth - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const monthStr = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      const rev = invoices
        .filter((inv: any) => {
          const id = new Date(inv.paymentDate || inv.createdAt);
          return id.getMonth() === m && id.getFullYear() === y && inv.amountPaid > 0;
        })
        .reduce((sum: number, inv: any) => sum + (inv.amountPaid || 0), 0);
      revenueByMonth.push({ month: monthStr, revenue: rev });
    }

    // Appointments per day (last 7 days)
    const appointmentsPerDay: Array<{ day: string; count: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString('default', { weekday: 'short' });
      const count = appointments.filter((a: any) => {
        const ad = new Date(a.appointmentDate);
        return ad.toDateString() === d.toDateString();
      }).length;
      appointmentsPerDay.push({ day: dayStr, count });
    }

    res.json({
      overview: {
        totalPatients,
        newPatientsThisMonth,
        totalAppointments,
        scheduledAppointments,
        completedAppointments,
        cancelledAppointments,
        monthlyAppointments: monthlyAppointments.length,
        totalRevenue,
        monthlyRevenue,
        pendingAmount,
      },
      charts: {
        genderDistribution: genderDist,
        appointmentsByStatus,
        revenueByMonth,
        appointmentsPerDay,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
