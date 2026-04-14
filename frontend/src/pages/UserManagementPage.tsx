import React, { useEffect, useState } from 'react';
import { authService } from '../services/api';
import { AlertCircle, Search, X, UserPlus, UserX, UserCheck, KeyRound, ArrowUpDown, ArrowUp, ArrowDown, Eye, Edit, Mail, Phone, Calendar, Shield, Stethoscope, BadgeCheck } from 'lucide-react';
import Pagination from '../components/Pagination';
import { PHONE_PLACEHOLDER } from '../config/locale';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  loginId?: string;
  phone: string;
  role: string;
  specialization?: string;
  licenseNumber?: string;
  isActive: boolean;
  createdAt?: string;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  loginId: string;
  password: string;
  phone: string;
  role: string;
  specialization: string;
  licenseNumber: string;
}

const emptyForm: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  loginId: '',
  password: '',
  phone: '',
  role: 'doctor',
  specialization: '',
  licenseNumber: '',
};

const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  useEffect(() => { setCurrentPage(1); }, [searchTerm, roleFilter]);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editFormData, setEditFormData] = useState({ firstName: '', lastName: '', email: '', phone: '', role: '', specialization: '', licenseNumber: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await authService.getUsers();
      setUsers(response.data);
    } catch {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authService.createUser(formData);
      setSuccess(`${formData.role} account created successfully`);
      setShowModal(false);
      setFormData(emptyForm);
      setError('');
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget || newPassword.length < 6) return;
    try {
      await authService.updateUser(resetTarget._id, { password: newPassword });
      setSuccess(`Password reset for ${resetTarget.firstName} ${resetTarget.lastName}`);
      setResetTarget(null);
      setNewPassword('');
      setError('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  const toggleActive = async (user: User) => {
    const action = user.isActive ? 'deactivate' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${action} ${user.firstName} ${user.lastName}?`)) return;
    try {
      await authService.updateUser(user._id, { isActive: !user.isActive });
      fetchUsers();
      setSuccess(`User ${action}d successfully`);
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError(`Failed to ${action} user`);
    }
  };

  const openEditUser = (user: User) => {
    setEditFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      specialization: user.specialization || '',
      licenseNumber: user.licenseNumber || '',
    });
    setEditingUser(user);
    setViewingUser(null);
    setError('');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      await authService.updateUser(editingUser._id, editFormData);
      setSuccess(`User ${editFormData.firstName} ${editFormData.lastName} updated successfully`);
      setEditingUser(null);
      setError('');
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user');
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
    if (sortField !== field) return <ArrowUpDown size={14} className="opacity-30" />;
    return sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  const filteredUsers = users.filter((u) => {
    if (u.role === 'patient') return false;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      (u.firstName || '').toLowerCase().includes(term) ||
      (u.lastName || '').toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term);
    const matchesRole = !roleFilter || u.role === roleFilter;
    return matchesSearch && matchesRole;
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    if (sortField === 'name') return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`) * dir;
    if (sortField === 'isActive') return (a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1) * dir;
    if (sortField === 'createdAt') return (new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()) * dir;
    const valA = (a as any)[sortField] || '';
    const valB = (b as any)[sortField] || '';
    return String(valA).localeCompare(String(valB)) * dir;
  });

  const getRoleBadge = (role: string): string => {
    const styles: Record<string, string> = {
      admin: 'bg-red-100 text-red-700',
      doctor: 'bg-blue-100 text-blue-700',
      nurse: 'bg-green-100 text-green-700',
      receptionist: 'bg-purple-100 text-purple-700',
      patient: 'bg-gray-100 text-gray-700',
    };
    return styles[role] || 'bg-gray-100 text-gray-700';
  };

  const staffCount = users.filter((u) => u.role !== 'patient').length;
  const activeCount = users.filter((u) => u.isActive).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            {users.length} total users · {staffCount} staff · {activeCount} active
          </p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search users..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm">
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="doctor">Doctor</option>
            <option value="nurse">Nurse</option>
            <option value="receptionist">Receptionist</option>
          </select>
          <button
            onClick={() => { setFormData(emptyForm); setShowModal(true); setError(''); }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <UserPlus size={20} />
            Create User
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700">{success}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading users...</div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">{searchTerm || roleFilter ? 'No users match your filters' : 'No users found'}</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200">
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('name')}><span className="inline-flex items-center gap-1">Name <SortIcon field="name" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('loginId')}><span className="inline-flex items-center gap-1">Login ID <SortIcon field="loginId" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('email')}><span className="inline-flex items-center gap-1">Email <SortIcon field="email" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('phone')}><span className="inline-flex items-center gap-1">Phone <SortIcon field="phone" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('role')}><span className="inline-flex items-center gap-1">Role <SortIcon field="role" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('isActive')}><span className="inline-flex items-center gap-1">Status <SortIcon field="isActive" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 cursor-pointer select-none" onClick={() => handleSort('createdAt')}><span className="inline-flex items-center gap-1">Created <SortIcon field="createdAt" /></span></th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage).map((user) => (
                <tr key={user._id} className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${!user.isActive ? 'opacity-50' : ''}`}
                  onClick={() => setViewingUser(user)}>
                  <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                    {user.firstName} {user.lastName}
                    {user.specialization && (
                      <span className="block text-xs text-gray-500">{user.specialization}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700 font-mono">{user.loginId || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{user.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{user.phone || '-'}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getRoleBadge(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-sm" onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-2">
                    <button onClick={() => openEditUser(user)}
                      className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 hover:bg-blue-200 px-2 py-1 rounded text-xs transition">
                      <Edit size={14} /> Edit
                    </button>
                    <button onClick={() => { setResetTarget(user); setNewPassword(''); setError(''); }}
                      className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 hover:bg-amber-200 px-2 py-1 rounded text-xs transition">
                      <KeyRound size={14} /> Reset Pwd
                    </button>
                    <button onClick={() => toggleActive(user)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition ${
                        user.isActive ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}>
                      {user.isActive ? <><UserX size={14} /> Deactivate</> : <><UserCheck size={14} /> Activate</>}
                    </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredUsers.length}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={(val) => { setRowsPerPage(val); setCurrentPage(1); }}
          />
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">Reset Password</h2>
              <button onClick={() => setResetTarget(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600">
                Set a new password for <span className="font-semibold">{resetTarget.firstName} {resetTarget.lastName}</span> ({resetTarget.email})
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password *</label>
                <input type="password" value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  minLength={6} placeholder="Min 6 characters" autoFocus />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleResetPassword} disabled={newPassword.length < 6}
                  className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                  Reset Password
                </button>
                <button onClick={() => setResetTarget(null)}
                  className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition font-medium">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-gray-800">Create New User</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                  <input type="text" value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                  <input type="text" value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input type="email" value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Login ID *</label>
                <input type="text" value={formData.loginId}
                  onChange={(e) => setFormData({ ...formData, loginId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required placeholder="Unique login identifier" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                <input type="password" value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required minLength={6} placeholder="Min 6 characters" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input type="tel" value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required placeholder={PHONE_PLACEHOLDER} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                <select value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="doctor">Doctor</option>
                  <option value="nurse">Nurse</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              {formData.role === 'doctor' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
                    <input type="text" value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g., Cardiology" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
                    <input type="text" value={formData.licenseNumber}
                      onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g., MD-12345" />
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-4 border-t">
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
                  Create User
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

      {/* User Detail Modal */}
      {viewingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4" onClick={() => setViewingUser(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <Eye size={20} className="text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-800">User Details</h2>
              </div>
              <button onClick={() => setViewingUser(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getRoleBadge(viewingUser.role)}`}>
                  {viewingUser.role}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  viewingUser.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {viewingUser.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  {viewingUser.role === 'doctor' ? <Stethoscope size={24} className="text-blue-600" /> : <UserCheck size={24} className="text-blue-600" />}
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-800">{viewingUser.firstName} {viewingUser.lastName}</p>
                  {viewingUser.specialization && (
                    <p className="text-sm text-gray-500">{viewingUser.specialization}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Shield size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Login ID</p>
                    <p className="text-sm text-gray-800 font-mono">{viewingUser.loginId || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Email</p>
                    <p className="text-sm text-gray-800">{viewingUser.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Phone</p>
                    <p className="text-sm text-gray-800">{viewingUser.phone || '-'}</p>
                  </div>
                </div>
              </div>

              {viewingUser.licenseNumber && (
                <div className="flex items-start gap-3">
                  <BadgeCheck size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">License Number</p>
                    <p className="text-sm text-gray-800">{viewingUser.licenseNumber}</p>
                  </div>
                </div>
              )}

              {viewingUser.createdAt && (
                <div className="flex items-start gap-3">
                  <Calendar size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Account Created</p>
                    <p className="text-sm text-gray-800">{new Date(viewingUser.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                <button onClick={() => openEditUser(viewingUser)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium inline-flex items-center justify-center gap-2">
                  <Edit size={16} /> Edit User
                </button>
                <button onClick={() => { setResetTarget(viewingUser); setNewPassword(''); setError(''); setViewingUser(null); }}
                  className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition font-medium inline-flex items-center justify-center gap-2">
                  <KeyRound size={16} /> Reset Password
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4" onClick={() => setEditingUser(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-gray-800">Edit User</h2>
              <button onClick={() => setEditingUser(null)} className="text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                  <input type="text" value={editFormData.firstName}
                    onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                  <input type="text" value={editFormData.lastName}
                    onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input type="email" value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input type="tel" value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required placeholder={PHONE_PLACEHOLDER} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                <select value={editFormData.role}
                  onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="doctor">Doctor</option>
                  <option value="nurse">Nurse</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              {editFormData.role === 'doctor' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
                    <input type="text" value={editFormData.specialization}
                      onChange={(e) => setEditFormData({ ...editFormData, specialization: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g., Cardiology" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
                    <input type="text" value={editFormData.licenseNumber}
                      onChange={(e) => setEditFormData({ ...editFormData, licenseNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g., MD-12345" />
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-4 border-t">
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
                  Save Changes
                </button>
                <button type="button" onClick={() => setEditingUser(null)}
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

export default UserManagementPage;
