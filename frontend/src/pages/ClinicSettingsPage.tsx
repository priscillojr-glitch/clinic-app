import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { clinicService } from '../services/api';
import { Building2, UserPlus, Trash2, AlertCircle, Copy, Check, Clock, X } from 'lucide-react';

interface ClinicInfo {
  _id: string;
  clinicId: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  specializations: string[];
}

interface Member {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  clinics: Array<{ clinicId: string; role: string; isActive: boolean }>;
}

interface PendingInvitation {
  _id: string;
  email: string;
  role: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

const ClinicSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const clinicId = user?.clinicId as string | undefined;

  const [clinic, setClinic] = useState<ClinicInfo | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('doctor');
  const [inviting, setInviting] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState<Partial<ClinicInfo>>({});

  useEffect(() => {
    if (!clinicId) return;
    const load = async () => {
      try {
        const [clinicRes, membersRes, invitationsRes] = await Promise.all([
          clinicService.getById(clinicId),
          clinicService.getMembers(clinicId),
          clinicService.getInvitations(clinicId),
        ]);
        setClinic(clinicRes.data);
        setForm(clinicRes.data);
        setMembers(membersRes.data);
        setPendingInvitations(invitationsRes.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load clinic');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [clinicId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicId) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await clinicService.update(clinicId, form);
      setClinic(res.data.clinic);
      setSuccess('Clinic settings saved.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicId) return;
    setInviting(true);
    setError('');
    setSuccess('');
    setInviteLink('');
    setCopied(false);
    try {
      const res = await clinicService.invite(clinicId, { email: inviteEmail, role: inviteRole });
      const token = res.data.invitation?.token;
      const link = `${window.location.origin}/invite/${token}`;
      setInviteLink(link);
      setSuccess(`Invitation created for ${inviteEmail}. Share the link below.`);
      setInviteEmail('');
      const invitationsRes = await clinicService.getInvitations(clinicId);
      setPendingInvitations(invitationsRes.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create invitation');
    } finally {
      setInviting(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for environments where clipboard API isn't available
      const textarea = document.createElement('textarea');
      textarea.value = inviteLink;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    if (!clinicId) return;
    try {
      await clinicService.cancelInvitation(clinicId, invitationId);
      setPendingInvitations((prev) => prev.filter((i) => i._id !== invitationId));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to cancel invitation');
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!clinicId || !window.confirm('Remove this member from your clinic?')) return;
    try {
      await clinicService.removeMember(clinicId, userId);
      setMembers((prev) => prev.filter((m) => m._id !== userId));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove member');
    }
  };

  if (!clinicId) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-gray-500">
        No clinic context. Please select a clinic first.
      </div>
    );
  }

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-8 text-center text-gray-500">Loading...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Building2 className="text-blue-600" size={28} />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Clinic Settings</h1>
          <p className="text-gray-500 text-sm">{clinic?.clinicId}</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
          <AlertCircle className="text-red-600 flex-shrink-0" size={18} />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}
      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 text-green-700 text-sm">{success}</div>
      )}

      {/* Clinic Info Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-4">Clinic Information</h2>
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Clinic Name</label>
            <input type="text" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input type="tel" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input type="text" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input type="text" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
            <input type="text" value={form.state || ''} onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="sm:col-span-2 text-right">
            <button type="submit" disabled={saving}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Patient Registration Link */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-2">Patient Registration Link</h2>
        <p className="text-sm text-gray-500 mb-3">Share this link with patients so they can create their own account linked to your clinic.</p>
        <div className="flex items-center gap-2">
          <input type="text" readOnly
            value={`${window.location.origin}/register?clinic=${clinicId}`}
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-700" />
          <button
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/register?clinic=${clinicId}`);
            }}
            className="flex items-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition">
            <Copy size={14} /> Copy
          </button>
        </div>
      </div>

      {/* Team Members */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Team Members</h2>

        {/* Invite Staff */}
        <form onSubmit={handleInvite} className="flex flex-wrap gap-3 mb-4">
          <input type="email" placeholder="staff@email.com" value={inviteEmail} required
            onChange={(e) => setInviteEmail(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
          <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none">
            <option value="doctor">Doctor</option>
            <option value="nurse">Nurse</option>
            <option value="receptionist">Receptionist</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" disabled={inviting}
            className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50">
            <UserPlus size={16} />
            {inviting ? 'Sending...' : 'Send Invite'}
          </button>
        </form>

        {/* Invite link display */}
        {inviteLink && (
          <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-700 font-medium mb-1">Share this invitation link:</p>
            <div className="flex items-center gap-2">
              <input type="text" readOnly value={inviteLink}
                className="flex-1 px-2 py-1.5 border border-blue-200 rounded text-xs bg-white text-gray-700" />
              <button onClick={handleCopyLink}
                className="flex items-center gap-1 px-2 py-1.5 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition">
                {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
              </button>
            </div>
          </div>
        )}

        {/* Pending Invitations */}
        {pendingInvitations.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
              <Clock size={14} /> Pending Invitations
            </h3>
            <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg">
              {pendingInvitations.map((inv) => (
                <div key={inv._id} className="flex items-center justify-between px-3 py-2">
                  <div>
                    <p className="text-sm text-gray-700">{inv.email}</p>
                    <p className="text-xs text-gray-400">as {inv.role} — expires {new Date(inv.expiresAt).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => handleCancelInvitation(inv._id)}
                    className="text-red-400 hover:text-red-600 transition" title="Cancel invitation">
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Members */}
        <div className="divide-y divide-gray-100">
          {members.map((member) => {
            const membership = member.clinics?.find((c) => c.clinicId === clinicId);
            return (
              <div key={member._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{member.firstName} {member.lastName}</p>
                  <p className="text-xs text-gray-500">{member.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full capitalize">
                    {membership?.role || '—'}
                  </span>
                  {user?.role === 'admin' && member._id !== user?.id && (
                    <button onClick={() => handleRemoveMember(member._id)}
                      className="text-red-400 hover:text-red-600 transition" title="Remove member">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {members.length === 0 && (
            <p className="text-center text-gray-400 py-6 text-sm">No members found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClinicSettingsPage;
