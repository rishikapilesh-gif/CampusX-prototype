import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UserRole } from './types';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { AppShell } from './components/layout/AppShell';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { ExplorePage } from './pages/ExplorePage';
import { OpportunityDetailPage } from './pages/OpportunityDetailPage';
import { TalentDiscoveryPage } from './pages/TalentDiscoveryPage';
import { NearbyExplorerPage } from './pages/NearbyExplorerPage';
import { ConnectionsPage } from './pages/ConnectionsPage';
import { CollaborationHubPage } from './pages/CollaborationHubPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { OrganizerDashboardPage } from './pages/OrganizerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const ProtectedRoute: React.FC<{
  allowedRoles?: UserRole[];
  requireOnboarded?: boolean;
  children: React.ReactNode;
}> = ({ allowedRoles, requireOnboarded = true, children }) => {
  const { user, studentProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-sm" style={{ color: 'var(--cx-muted)' }}>
        Loading CampusX...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/app/admin" replace />;
    if (user.role === 'organizer') return <Navigate to="/app/organizer" replace />;
    return <Navigate to="/app/dashboard" replace />;
  }

  if (
    requireOnboarded &&
    user.role === 'student' &&
    studentProfile &&
    !studentProfile.onboarded
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

const GuestOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, studentProfile, loading } = useAuth();
  if (loading) return null;
  if (user) {
    if (user.role === 'admin') return <Navigate to="/app/admin" replace />;
    if (user.role === 'organizer') return <Navigate to="/app/organizer" replace />;
    if (studentProfile && !studentProfile.onboarded) return <Navigate to="/onboarding" replace />;
    return <Navigate to="/app/dashboard" replace />;
  }
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route
      path="/login"
      element={
        <GuestOnlyRoute>
          <LoginPage />
        </GuestOnlyRoute>
      }
    />
    <Route
      path="/register"
      element={
        <GuestOnlyRoute>
          <RegisterPage />
        </GuestOnlyRoute>
      }
    />
    <Route
      path="/onboarding"
      element={
        <ProtectedRoute allowedRoles={['student']} requireOnboarded={false}>
          <OnboardingPage />
        </ProtectedRoute>
      }
    />

    <Route
      path="/app"
      element={
        <ProtectedRoute>
          <AppShell />
        </ProtectedRoute>
      }
    >
      <Route
        path="dashboard"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="explore" element={<ExplorePage />} />
      <Route path="opportunities/:id" element={<OpportunityDetailPage />} />
      <Route
        path="nearby"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <NearbyExplorerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="talent"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <TalentDiscoveryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="connections"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <ConnectionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="collaboration"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <CollaborationHubPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="portfolio"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <PortfolioPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="notifications"
        element={
          <ProtectedRoute allowedRoles={['student', 'organizer']}>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="profile"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="organizer"
        element={
          <ProtectedRoute allowedRoles={['organizer']}>
            <OrganizerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/app/explore" replace />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
