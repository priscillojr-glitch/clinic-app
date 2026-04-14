import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { authService, clinicService } from '../services/api';

interface ClinicMembership {
  clinicId: string;
  clinicDbId: string;
  name: string;
  city?: string;
  role: string;
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  loginId: string;
  role: string;
  clinicId?: string;
  phone?: string;
  specialization?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  pendingClinics: ClinicMembership[] | null;
  register: (data: any) => Promise<any>;
  login: (credentials: { loginId: string; password: string }) => Promise<any>;
  selectClinic: (clinicId: string) => Promise<void>;
  cancelClinicSelection: () => void;
  logout: () => void;
  setToken: React.Dispatch<React.SetStateAction<string | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  // When backend returns requiresClinicSelection, we cache the clinic list here
  const [pendingClinics, setPendingClinics] = useState<ClinicMembership[] | null>(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    }
  }, [token]);

  const register = async (data: any) => {
    const response = await authService.register(data);
    setToken(response.data.token);
    setUser(response.data.user);
    localStorage.setItem('token', response.data.token);
    return response.data;
  };

  const login = async (credentials: { loginId: string; password: string }) => {
    const response = await authService.login(credentials);
    const data = response.data;

    if (data.requiresClinicSelection) {
      // Store the temporary unscoped token so select-clinic can be called
      localStorage.setItem('pendingToken', data.tempToken || '');
      setPendingClinics(data.clinics || []);
      // Temporarily store user info so LoginPage can display it
      setUser(data.user);
      return data;
    }

    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('token', data.token);
    return data;
  };

  const selectClinic = async (clinicId: string) => {
    const response = await clinicService.selectClinic(clinicId);
    const { token: newToken, role, clinicId: selectedClinicId } = response.data;
    localStorage.removeItem('pendingToken');
    setToken(newToken);
    setUser((prev) => prev ? { ...prev, role, clinicId: selectedClinicId } : prev);
    localStorage.setItem('token', newToken);
    setPendingClinics(null);
  };

  const cancelClinicSelection = () => {
    setPendingClinics(null);
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('pendingToken');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setPendingClinics(null);
    localStorage.removeItem('token');
    localStorage.removeItem('pendingToken');
  };

  const fetchCurrentUser = async () => {
    try {
      if (token) {
        const response = await authService.getCurrentUser();
        setUser(response.data);
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, loading, pendingClinics, register, login, selectClinic, cancelClinicSelection, logout, setToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
