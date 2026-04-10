import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X, Home, Users, Calendar, FileText } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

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
          <div className="hidden md:flex items-center gap-8">
            <Link to="/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition">
              <Home size={20} />
              <span>Dashboard</span>
            </Link>
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'doctor') && (
              <Link to="/patients" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition">
                <Users size={20} />
                <span>Patients</span>
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'doctor' || user.role === 'patient') && (
              <Link to="/appointments" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition">
                <Calendar size={20} />
                <span>Appointments</span>
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'patient') && (
              <Link to="/billing" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition">
                <FileText size={20} />
                <span>Billing</span>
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
            <Link to="/dashboard" className="block py-2 text-gray-700 hover:text-blue-600">
              Dashboard
            </Link>
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'doctor') && (
              <Link to="/patients" className="block py-2 text-gray-700 hover:text-blue-600">
                Patients
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'doctor' || user.role === 'patient') && (
              <Link to="/appointments" className="block py-2 text-gray-700 hover:text-blue-600">
                Appointments
              </Link>
            )}
            {(user.role === 'admin' || user.role === 'receptionist' || user.role === 'patient') && (
              <Link to="/billing" className="block py-2 text-gray-700 hover:text-blue-600">
                Billing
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
