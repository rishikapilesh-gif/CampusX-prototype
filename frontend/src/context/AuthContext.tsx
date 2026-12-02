import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthUser, OrganizerProfile, StudentProfile } from '../types';
import { apiRequest, getStoredToken, setStoredToken } from '../lib/api';

interface AuthContextValue {
  user: AuthUser | null;
  studentProfile: StudentProfile | null;
  organizerProfile: OrganizerProfile | null;
  profileCompletion: number;
  unreadNotifications: number;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ user: AuthUser; onboarded: boolean }>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'organizer';
    organizationName?: string;
    departmentOrClub?: string;
  }) => Promise<{ user: AuthUser; onboarded: boolean }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  refreshUnreadCount: () => Promise<void>;
  setStudentProfile: React.Dispatch<React.SetStateAction<StudentProfile | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [organizerProfile, setOrganizerProfile] = useState<OrganizerProfile | null>(null);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshUnreadCount = useCallback(async () => {
    if (!getStoredToken()) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const data = await apiRequest<{ unreadCount: number }>('/notifications');
      setUnreadNotifications(data.unreadCount || 0);
    } catch {
      // Ignore transient errors
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setStudentProfile(null);
      setOrganizerProfile(null);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest<{
        user: AuthUser;
        profile: StudentProfile | OrganizerProfile | null;
        profileCompletion: number;
      }>('/auth/me');
      setUser(data.user);
      if (data.user.role === 'student') {
        setStudentProfile(data.profile as StudentProfile | null);
        setOrganizerProfile(null);
      } else if (data.user.role === 'organizer') {
        setOrganizerProfile(data.profile as OrganizerProfile | null);
        setStudentProfile(null);
      } else {
        setStudentProfile(null);
        setOrganizerProfile(null);
      }
      setProfileCompletion(data.profileCompletion ?? 100);
      await refreshUnreadCount();
    } catch {
      setStoredToken(null);
      setUser(null);
      setStudentProfile(null);
      setOrganizerProfile(null);
    } finally {
      setLoading(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<{
      token: string;
      user: AuthUser;
      profile: StudentProfile | OrganizerProfile | null;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(data.token);
    setUser(data.user);
    let onboarded = true;
    if (data.user.role === 'student') {
      const sp = data.profile as StudentProfile | null;
      setStudentProfile(sp);
      setOrganizerProfile(null);
      onboarded = Boolean(sp?.onboarded);
    } else if (data.user.role === 'organizer') {
      setOrganizerProfile(data.profile as OrganizerProfile | null);
      setStudentProfile(null);
    }
    await refreshUnreadCount();
    return { user: data.user, onboarded };
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'organizer';
    organizationName?: string;
    departmentOrClub?: string;
  }) => {
    const data = await apiRequest<{
      token: string;
      user: AuthUser;
      profile: StudentProfile | OrganizerProfile | null;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(data.token);
    setUser(data.user);
    let onboarded = true;
    if (data.user.role === 'student') {
      const sp = data.profile as StudentProfile | null;
      setStudentProfile(sp);
      setOrganizerProfile(null);
      onboarded = Boolean(sp?.onboarded);
    } else {
      setOrganizerProfile(data.profile as OrganizerProfile | null);
      setStudentProfile(null);
    }
    await refreshUnreadCount();
    return { user: data.user, onboarded };
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setStudentProfile(null);
    setOrganizerProfile(null);
    setUnreadNotifications(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        organizerProfile,
        profileCompletion,
        unreadNotifications,
        loading,
        login,
        register,
        logout,
        refreshUser,
        refreshUnreadCount,
        setStudentProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
