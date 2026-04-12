import React, { useState, useEffect } from 'react';
import { auditLogService } from '../services/api';
import { Shield, Search } from 'lucide-react';

interface AuditLog {
  _id: string; action: string; resource: string; resourceId: string;
  userEmail: string; userRole: string; details: string;
  method: string; path: string; statusCode: number; timestamp: string;
}

const AuditLogPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [resourceFilter, setResourceFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await auditLogService.getAll({
        resource: resourceFilter || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        limit: 200,
      });
      setLogs(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchLogs(); }, []);

  const actionColors: Record<string, string> = {
    CREATE: 'bg-green-100 text-green-800', READ: 'bg-blue-100 text-blue-800',
    UPDATE: 'bg-yellow-100 text-yellow-800', DELETE: 'bg-red-100 text-red-800',
    LOGIN: 'bg-purple-100 text-purple-800',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-6"><Shield />Audit Log</h1>

      <div className="flex flex-wrap gap-4 mb-4 items-end">
        <div>
          <label className="block text-sm font-medium mb-1">Resource</label>
          <select value={resourceFilter} onChange={e => setResourceFilter(e.target.value)} className="border rounded-lg p-2">
            <option value="">All</option>
            <option value="patient">Patient</option><option value="appointment">Appointment</option>
            <option value="billing">Billing</option><option value="medical-record">Medical Record</option>
            <option value="prescription">Prescription</option><option value="lab-result">Lab Result</option>
            <option value="inventory">Inventory</option><option value="auth">Auth</option>
            <option value="schedule">Schedule</option><option value="notification">Notification</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Start Date</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End Date</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="border rounded-lg p-2" />
        </div>
        <button onClick={fetchLogs} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
          <Search size={16} />Filter
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50"><tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Timestamp</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Action</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Resource</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">User</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Details</th>
          </tr></thead>
          <tbody>
            {logs.map(log => (
              <tr key={log._id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-600">{new Date(log.timestamp).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${actionColors[log.action] || 'bg-gray-100'}`}>{log.action}</span>
                </td>
                <td className="px-4 py-3 text-sm capitalize">{log.resource}</td>
                <td className="px-4 py-3 text-sm">
                  <div>{log.userEmail || '-'}</div>
                  <div className="text-xs text-gray-400 capitalize">{log.userRole}</div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {(() => {
                    const raw = log.details || `${log.method || ''} ${log.path || ''}`;
                    try {
                      const parsed = JSON.parse(raw);
                      return (
                        <ul className="space-y-0.5">
                          {Object.entries(parsed).map(([k, v]) => {
                            // Skip raw ObjectId fields — internal IDs, not meaningful here
                            if (k.endsWith('Id') && typeof v === 'string' && /^[a-f0-9]{24}$/i.test(v)) return null;

                            let display: React.ReactNode;

                            if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) {
                              // ISO date string (with or without seconds)
                              const d = new Date(v);
                              display = !isNaN(d.getTime()) ? d.toLocaleString() : v;
                            } else if (Array.isArray(v)) {
                              // Array of primitives or objects (e.g. symptoms, diagnosis)
                              display = v.map(item =>
                                item && typeof item === 'object'
                                  ? Object.values(item as Record<string, unknown>).filter(Boolean).join(' ')
                                  : String(item)
                              ).join('; ');
                            } else if (v && typeof v === 'object') {
                              // Nested object (e.g. vitalSigns)
                              display = Object.entries(v as Record<string, unknown>)
                                .filter(([, sv]) => sv !== null && sv !== undefined && sv !== '')
                                .map(([sk, sv]) => `${sk}: ${sv}`)
                                .join(', ');
                            } else {
                              display = String(v);
                            }

                            return (
                              <li key={k}><span className="font-medium text-gray-700">{k}:</span> {display}</li>
                            );
                          })}
                        </ul>
                      );
                    } catch {
                      return raw;
                    }
                  })()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="text-center text-gray-500 py-8">Loading...</p>}
        {!loading && logs.length === 0 && <p className="text-center text-gray-500 py-8">No audit logs found.</p>}
      </div>
    </div>
  );
};

export default AuditLogPage;
