import React, { useEffect, useState } from 'react';
import { clinicService, authService } from '../services/api';
import { Search, UserCog, ToggleLeft, ToggleRight, Building2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import Pagination from '../components/Pagination';

interface StaffUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  loginId?: string;
  phone: string;
  role: string;
  isActive: boolean;
  createdAt?: string;
  clinics?: { clinicId: { _id: string; name: string; clinicId?: string } | string; role: string; isActive: boolean }[];
}

const StaffManagementPage: React.FC = () => {
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [toggling, setToggling] = useState<string | null>(null);
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => { setCurrentPage(1); }, [search, roleFilter]);

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await clinicService.getStaff();
      setStaff(res.data);
    } catch (error) {
      console.error('Error fetching staff:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (userId: string, currentActive: boolean) => {
    setToggling(userId);
    try {
      await authService.updateUser(userId, { isActive: !currentActive });
      setStaff((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isActive: !currentActive } : u))
      );
    } catch (error) {
      console.error('Error toggling user status:', error);
    } finally {
      setToggling(null);
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon: React.FC<{ field: string }> = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown size={13} className="opacity-30 inline ml-1" />;
    return sortDirection === 'asc'
      ? <ArrowUp size={13} className="inline ml-1" />
      : <ArrowDown size={13} className="inline ml-1" />;
  };

  const filtered = staff.filter((u) => {
    const matchesSearch =
      !search ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      (u.loginId || '').toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = !roleFilter || u.role === roleFilter;
    return matchesSearch && matchesRole;
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortField === 'name') return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`) * dir;
    if (sortField === 'isActive') return (a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1) * dir;
    const valA = (a as any)[sortField] || '';
    const valB = (b as any)[sortField] || '';
    return String(valA).localeCompare(String(valB)) * dir;
  });

  const paginated = filtered.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const roles = Array.from(new Set(staff.map((u) => u.role)));

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700';
      case 'doctor': return 'bg-blue-100 text-blue-700';
      case 'nurse': return 'bg-teal-100 text-teal-700';
      case 'receptionist': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading staff...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <UserCog size={28} /> Staff Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage all non-patient users across clinics</p>
        </div>
        <span className="text-sm text-gray-500">{filtered.length} of {staff.length} users</span>

      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
        >
          <option value="">All Roles</option>
          {roles.map((r) => (
            <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => handleSort('name')}>Name <SortIcon field="name" /></th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => handleSort('loginId')}>Login ID <SortIcon field="loginId" /></th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => handleSort('email')}>Email <SortIcon field="email" /></th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => handleSort('role')}>Role <SortIcon field="role" /></th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Clinic(s)</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => handleSort('isActive')}>Status <SortIcon field="isActive" /></th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginated.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                    <p className="text-xs text-gray-500">{user.phone || '-'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono">{user.loginId || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRoleBadgeColor(user.role)}`}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {(user.clinics || []).map((m, i) => {
                        const clinicName = typeof m.clinicId === 'object' && m.clinicId?.name ? m.clinicId.name : 'Unknown';
                        return (
                          <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                            <Building2 size={12} /> {clinicName}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => toggleActive(user._id, user.isActive)}
                      disabled={toggling === user._id}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        user.isActive
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-green-50 text-green-600 hover:bg-green-100'
                      } ${toggling === user._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {user.isActive ? (
                        <><ToggleRight size={16} /> Deactivate</>
                      ) : (
                        <><ToggleLeft size={16} /> Activate</>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">No staff members found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setCurrentPage(1); }}
        />
      </div>
    </div>
  );
};

export default StaffManagementPage;
