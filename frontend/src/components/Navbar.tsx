import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LogOut, Menu, X, Home, Users, Calendar, FileText, Stethoscope, Pill,
  TestTube2, Clock, Package, BarChart3, Shield, UserCircle, ChevronDown, UserPlus, Settings, Building2, Lock
} from 'lucide-react';
import ChangePasswordModal from './ChangePasswordModal';

interface DropdownItem {
  to: string;
  icon: React.ReactNode;
  label: string;
}

interface DropdownProps {
  label: string;
  icon: React.ReactNode;
  items: DropdownItem[];
}

const NavDropdown: React.FC<DropdownProps> = ({ label, icon, items }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
        {icon}
        <span>{label}</span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
          {items.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">
              {item.icon}
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState('');
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const r = user.role;
  const isSuperAdmin = r === 'super-admin';
  const isStaff = r === 'admin' || r === 'receptionist' || r === 'doctor' || r === 'nurse';
  const isClinical = r === 'admin' || r === 'doctor' || r === 'nurse';

  // Build dropdown items based on role
  const clinicalItems: DropdownItem[] = [];
  if (isClinical) clinicalItems.push({ to: '/medical-records', icon: <Stethoscope size={16} />, label: 'Medical Records' });
  if (r === 'admin' || r === 'doctor') clinicalItems.push({ to: '/prescriptions', icon: <Pill size={16} />, label: 'Prescriptions' });
  if (isClinical) clinicalItems.push({ to: '/lab-results', icon: <TestTube2 size={16} />, label: 'Lab Results' });

  const operationsItems: DropdownItem[] = [];
  if (r === 'admin' || r === 'receptionist' || r === 'patient') operationsItems.push({ to: '/billing', icon: <FileText size={16} />, label: 'Billing' });
  if (isStaff) operationsItems.push({ to: '/schedules', icon: <Clock size={16} />, label: 'Schedules' });
  if (r === 'admin' || r === 'nurse') operationsItems.push({ to: '/inventory', icon: <Package size={16} />, label: 'Inventory' });

  const adminItems: DropdownItem[] = [];
  if (r === 'admin') {
    adminItems.push({ to: '/users', icon: <UserPlus size={16} />, label: 'Users' });
    adminItems.push({ to: '/analytics', icon: <BarChart3 size={16} />, label: 'Analytics' });
    adminItems.push({ to: '/audit-logs', icon: <Shield size={16} />, label: 'Audit Logs' });
    adminItems.push({ to: '/clinic-settings', icon: <Building2 size={16} />, label: 'Clinic Settings' });
  }
  if (r === 'super-admin') {
    adminItems.push({ to: '/clinics', icon: <Building2 size={16} />, label: 'All Clinics' });
    adminItems.push({ to: '/staff', icon: <UserPlus size={16} />, label: 'Staff' });
    adminItems.push({ to: '/audit-logs', icon: <Shield size={16} />, label: 'Audit Logs' });
  }

  const toggleMobileSection = (section: string) => {
    setMobileSection(mobileSection === section ? '' : section);
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">C</span>
            </div>
            <span className="text-xl font-bold text-gray-800 hidden sm:inline">Clinic</span>
          </Link>
          {r === 'super-admin' && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
              <Shield size={10} /> Super Admin
            </span>
          )}

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/dashboard" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
              <Home size={18} />
              <span>Dashboard</span>
            </Link>
            {(r === 'admin' || r === 'receptionist' || r === 'doctor') && (
              <Link to="/patients" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <Users size={18} />
                <span>Patients</span>
              </Link>
            )}
            {!isSuperAdmin && r !== 'nurse' && (
              <Link to="/appointments" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <Calendar size={18} />
                <span>Appointments</span>
              </Link>
            )}
            {clinicalItems.length > 0 && (
              <NavDropdown label="Clinical" icon={<Stethoscope size={18} />} items={clinicalItems} />
            )}
            {operationsItems.length > 0 && (
              <NavDropdown label="Operations" icon={<Settings size={18} />} items={operationsItems} />
            )}
            {adminItems.length > 0 && (
              <NavDropdown label="Admin" icon={<Shield size={18} />} items={adminItems} />
            )}
            {r === 'patient' && (
              <Link to="/portal" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <UserCircle size={18} />
                <span>My Portal</span>
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3" ref={userMenuRef}>
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-2 py-1 transition">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-700">{user.firstName} {user.lastName}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                  </div>
                  <ChevronDown size={14} className={`text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <button onClick={() => { setShowChangePassword(true); setUserMenuOpen(false); }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">
                      <Lock size={16} /> Change Password
                    </button>
                    <button onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition">
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button className="md:hidden text-gray-700" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t">
            <Link to="/dashboard" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
              Dashboard
            </Link>
            {(r === 'admin' || r === 'receptionist' || r === 'doctor') && (
              <Link to="/patients" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Patients
              </Link>
            )}
            {!isSuperAdmin && r !== 'nurse' && (
              <Link to="/appointments" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Appointments
              </Link>
            )}

            {clinicalItems.length > 0 && (
              <div>
                <button onClick={() => toggleMobileSection('clinical')}
                  className="flex items-center justify-between w-full py-2 text-gray-700 hover:text-blue-600">
                  <span>Clinical</span>
                  <ChevronDown size={16} className={`transition-transform ${mobileSection === 'clinical' ? 'rotate-180' : ''}`} />
                </button>
                {mobileSection === 'clinical' && (
                  <div className="pl-4 border-l-2 border-blue-200 ml-2">
                    {clinicalItems.map((item) => (
                      <Link key={item.to} to={item.to} className="block py-1.5 text-sm text-gray-600 hover:text-blue-600"
                        onClick={() => setMenuOpen(false)}>
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {operationsItems.length > 0 && (
              <div>
                <button onClick={() => toggleMobileSection('operations')}
                  className="flex items-center justify-between w-full py-2 text-gray-700 hover:text-blue-600">
                  <span>Operations</span>
                  <ChevronDown size={16} className={`transition-transform ${mobileSection === 'operations' ? 'rotate-180' : ''}`} />
                </button>
                {mobileSection === 'operations' && (
                  <div className="pl-4 border-l-2 border-blue-200 ml-2">
                    {operationsItems.map((item) => (
                      <Link key={item.to} to={item.to} className="block py-1.5 text-sm text-gray-600 hover:text-blue-600"
                        onClick={() => setMenuOpen(false)}>
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {adminItems.length > 0 && (
              <div>
                <button onClick={() => toggleMobileSection('admin')}
                  className="flex items-center justify-between w-full py-2 text-gray-700 hover:text-blue-600">
                  <span>Admin</span>
                  <ChevronDown size={16} className={`transition-transform ${mobileSection === 'admin' ? 'rotate-180' : ''}`} />
                </button>
                {mobileSection === 'admin' && (
                  <div className="pl-4 border-l-2 border-blue-200 ml-2">
                    {adminItems.map((item) => (
                      <Link key={item.to} to={item.to} className="block py-1.5 text-sm text-gray-600 hover:text-blue-600"
                        onClick={() => setMenuOpen(false)}>
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {r === 'patient' && (
              <Link to="/portal" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                My Portal
              </Link>
            )}
            <button onClick={handleLogout}
              className="block w-full text-left py-2 text-red-600 hover:text-red-700 border-t mt-2 pt-2">
              Logout
            </button>
            <button onClick={() => { setShowChangePassword(true); setMenuOpen(false); }}
              className="block w-full text-left py-2 text-gray-700 hover:text-blue-600 text-sm">
              Change Password
            </button>
          </div>
        )}
      </div>
      {showChangePassword && <ChangePasswordModal onClose={() => setShowChangePassword(false)} />}
    </nav>
  );
};

export default Navbar;
