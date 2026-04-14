import React, { useEffect, useState } from 'react';
import { clinicService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Building2, CheckCircle, XCircle, Users } from 'lucide-react';

interface Clinic {
  _id: string;
  clinicId: string;
  name: string;
  email: string;
  phone: string;
  city?: string;
  state?: string;
  isActive: boolean;
  createdAt: string;
}

const ClinicsPage: React.FC = () => {
  const { user } = useAuth();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await clinicService.getAll();
        setClinics(res.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load clinics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleToggleActive = async (clinic: Clinic) => {
    try {
      if (clinic.isActive) {
        await clinicService.deactivate(clinic._id);
      } else {
        await clinicService.update(clinic._id, { isActive: true });
      }
      setClinics((prev) =>
        prev.map((c) => (c._id === clinic._id ? { ...c, isActive: !clinic.isActive } : c))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update clinic');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center text-gray-500">Loading clinics...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Building2 className="text-blue-600" size={28} />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">All Clinics</h1>
            <p className="text-gray-500 text-sm">{clinics.length} clinic{clinics.length !== 1 ? 's' : ''} registered</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">{error}</div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wide">Clinic</th>
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Contact</th>
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Location</th>
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Registered</th>
              <th className="text-right py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {clinics.map((clinic) => (
              <tr key={clinic._id} className="hover:bg-gray-50 transition">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-600 font-bold text-sm">{clinic.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{clinic.name}</p>
                      <p className="text-xs text-gray-500">{clinic.clinicId}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6 hidden md:table-cell">
                  <p className="text-sm text-gray-700">{clinic.email}</p>
                  <p className="text-xs text-gray-500">{clinic.phone}</p>
                </td>
                <td className="py-4 px-6 hidden lg:table-cell text-sm text-gray-600">
                  {[clinic.city, clinic.state].filter(Boolean).join(', ') || '—'}
                </td>
                <td className="py-4 px-6">
                  {clinic.isActive ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full">
                      <CheckCircle size={12} /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
                      <XCircle size={12} /> Inactive
                    </span>
                  )}
                </td>
                <td className="py-4 px-6 hidden lg:table-cell text-sm text-gray-500">
                  {new Date(clinic.createdAt).toLocaleDateString()}
                </td>
                <td className="py-4 px-6 text-right">
                  <button
                    onClick={() => handleToggleActive(clinic)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-lg transition ${
                      clinic.isActive
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-green-50 text-green-600 hover:bg-green-100'
                    }`}
                  >
                    {clinic.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
            {clinics.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-gray-400">
                  No clinics registered yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClinicsPage;
