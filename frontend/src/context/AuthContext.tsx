import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserProfile, UserPreference } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; full_name: string; password: string; interface_language?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  updatePreferences: (pref: Partial<UserPreference>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('rmd_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchUser = async () => {
    try {
      const userData = await api.getMe();
      setUser(userData);
    } catch (e) {
      // If token expired, clear session
      setToken(null);
      setUser(null);
      localStorage.removeItem('rmd_token');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setToken(res.access_token);
    localStorage.setItem('rmd_token', res.access_token);
    await fetchUser();
  };

  const register = async (data: { email: string; full_name: string; password: string; interface_language?: string }) => {
    const res = await api.register(data);
    setToken(res.access_token);
    localStorage.setItem('rmd_token', res.access_token);
    await fetchUser();
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('rmd_token');
  };

  const refreshUser = async () => {
    if (token) await fetchUser();
  };

  const updateProfile = async (profileData: Partial<UserProfile>) => {
    const updated = await api.updateProfile(profileData);
    if (user) {
      setUser({ ...user, profile: updated });
    }
  };

  const updatePreferences = async (prefData: Partial<UserPreference>) => {
    const updated = await api.updatePreferences(prefData);
    if (user) {
      setUser({ ...user, preference: updated });
    }
  };

  const deleteAccount = async () => {
    await api.deleteAccount();
    logout();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        updateProfile,
        updatePreferences,
        deleteAccount,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
