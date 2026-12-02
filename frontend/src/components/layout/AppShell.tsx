import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  Briefcase,
  Compass,
  Flag,
  Home,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Shield,
  Sun,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Avatar } from '../ui/Common';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const AppShell: React.FC = () => {
  const { user, studentProfile, organizerProfile, unreadNotifications, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const studentNav: NavItem[] = [
    { to: '/app/dashboard', label: 'Dashboard', icon: Home },
    { to: '/app/explore', label: 'Explore', icon: Compass },
    { to: '/app/nearby', label: 'Nearby Explorer', icon: MapPin },
    { to: '/app/talent', label: 'Hidden Talent', icon: Zap },
    { to: '/app/connections', label: 'Connections', icon: Users },
    { to: '/app/collaboration', label: 'Collaboration Hub', icon: Flag },
    { to: '/app/portfolio', label: 'Portfolio', icon: Award },
    { to: '/app/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/app/profile', label: 'Profile', icon: User },
  ];

  const organizerNav: NavItem[] = [
    { to: '/app/organizer', label: 'Organizer Console', icon: Briefcase },
    { to: '/app/explore', label: 'Public Feed', icon: Compass },
    { to: '/app/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
  ];

  const adminNav: NavItem[] = [
    { to: '/app/admin', label: 'Moderation Console', icon: Shield },
    { to: '/app/explore', label: 'Approved Feed', icon: Compass },
  ];

  const navItems =
    user?.role === 'admin'
      ? adminNav
      : user?.role === 'organizer'
      ? organizerNav
      : studentNav;

  const displayName =
    studentProfile?.fullName || organizerProfile?.contactName || user?.name || 'CampusX User';
  const subLabel =
    user?.role === 'admin'
      ? 'Administrator'
      : user?.role === 'organizer'
      ? organizerProfile?.organizationName || 'Organizer'
      : studentProfile?.department || 'Student';
  const hue = studentProfile?.avatarHue ?? organizerProfile?.avatarHue ?? 262;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex">
      {/* Mobile Scrim */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Primary sidebar navigation"
        className={`no-print fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r p-4 transition-transform duration-200 lg:translate-x-0 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          backgroundColor: 'var(--cx-bg-secondary)',
          borderColor: 'var(--cx-border)',
        }}
      >
        <div className="flex items-center justify-between px-2 pb-5">
          <Link to="/" className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight">
            <span
              className="w-8 h-8 rounded-xl grid place-items-center text-white font-extrabold text-sm"
              style={{ background: 'var(--cx-gradient)' }}
            >
              X
            </span>
            <span>
              Campus<span className="cx-grad-text">X</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden p-1.5 rounded-lg"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--cx-text)] bg-violet-500/15 border border-violet-500/30'
                      : 'text-[var(--cx-muted)] hover:text-[var(--cx-text)] hover:bg-[var(--cx-card-secondary)]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge ? (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-violet-600 text-white">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t space-y-3" style={{ borderColor: 'var(--cx-border)' }}>
          <div className="cx-card-flat p-3 flex items-center gap-3">
            <Avatar name={displayName} hue={hue} size={36} />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate">{displayName}</div>
              <div className="text-xs truncate" style={{ color: 'var(--cx-muted)' }}>
                {subLabel}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border hover:border-red-400/50 text-red-400"
            style={{ borderColor: 'var(--cx-border)' }}
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header
          className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 px-4 sm:px-7 py-3 border-b backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--cx-bg) 84%, transparent)',
            borderColor: 'var(--cx-border)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-medium hidden sm:inline" style={{ color: 'var(--cx-muted)' }}>
              Sri Eshwar College of Engineering · Coimbatore
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-xl border"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user?.role !== 'admin' && (
              <Link
                to="/app/notifications"
                aria-label="Notifications"
                className="relative p-2 rounded-xl border"
                style={{
                  borderColor: 'var(--cx-border)',
                  backgroundColor: 'var(--cx-card-secondary)',
                }}
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold grid place-items-center">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
