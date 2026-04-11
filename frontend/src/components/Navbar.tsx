import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X, Home, Users, Calendar, FileText, Stethoscope, Pill, TestTube2, Clock, Package, BarChart3, Shield, UserCircle } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const isStaff = user.role === 'admin' || user.role === 'receptionist' || user.role === 'doctor' || user.role === 'nurse';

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

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/dashboard" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
              <Home size={18} />
              <span>Dashboard</span>
            </Link>
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'doctor') && (
              <Link to="/patients" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <Users size={18} />
                <span>Patients</span>
              </Link>
            )}
            {(user.role !== 'nurse') && (
              <Link to="/appointments" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <Calendar size={18} />
                <span>Appointments</span>
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'patient') && (
              <Link to="/billing" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <FileText size={18} />
                <span>Billing</span>
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'doctor' || user.role === 'nurse') && (
              <Link to="/medical-records" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <Stethoscope size={18} />
                <span>Records</span>
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'doctor') && (
              <Link to="/prescriptions" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <Pill size={18} />
                <span>Rx</span>
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'doctor' || user.role === 'nurse') && (
              <Link to="/lab-results" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <TestTube2 size={18} />
                <span>Lab</span>
              </Link>
            )}
            {isStaff && (
              <Link to="/schedules" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <Clock size={18} />
                <span>Schedules</span>
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'nurse') && (
              <Link to="/inventory" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <Package size={18} />
                <span>Inventory</span>
              </Link>
            )}
            {user.role === 'admin' && (
              <>
                <Link to="/analytics" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                  <BarChart3 size={18} />
                  <span>Analytics</span>
                </Link>
                <Link to="/audit-logs" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                  <Shield size={18} />
                  <span>Audit</span>
                </Link>
              </>
            )}
            {user.role === 'patient' && (
              <Link to="/portal" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition text-sm">
                <UserCircle size={18} />
                <span>My Portal</span>
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-red-600 transition"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-gray-700"
              onClick={() => setMenuOpen(!menuOpen)}
            >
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
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'doctor') && (
              <Link to="/patients" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Patients
              </Link>
            )}
            {(user.role !== 'nurse') && (
              <Link to="/appointments" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Appointments
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'patient') && (
              <Link to="/billing" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Billing
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'doctor' || user.role === 'nurse') && (
              <Link to="/medical-records" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Medical Records
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'doctor') && (
              <Link to="/prescriptions" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Prescriptions
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'doctor' || user.role === 'nurse') && (
              <Link to="/lab-results" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Lab Results
              </Link>
            )}
            {isStaff && (
              <Link to="/schedules" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Schedules
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'nurse') && (
              <Link to="/inventory" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                Inventory
              </Link>
            )}
            {user.role === 'admin' && (
              <>
                <Link to="/analytics" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                  Analytics
                </Link>
                <Link to="/audit-logs" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                  Audit Logs
                </Link>
              </>
            )}
            {user.role === 'patient' && (
              <Link to="/portal" className="block py-2 text-gray-700 hover:text-blue-600" onClick={() => setMenuOpen(false)}>
                My Portal
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="block w-full text-left py-2 text-red-600 hover:text-red-700 border-t mt-2 pt-2"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
