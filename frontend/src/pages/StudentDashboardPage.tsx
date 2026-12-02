import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Bell,
  Bookmark,
  Calendar,
  Compass,
  Flag,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { NotificationItem, OpportunityItem, StudentProfile, TalentAssessmentData } from '../types';
import { OpportunityCard } from '../components/opportunities/OpportunityCard';
import { DashboardSkeleton, EmptyState } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

interface DashboardResponse {
  profile: StudentProfile;
  profileCompletion: number;
  recommendedOpportunities: OpportunityItem[];
  upcomingEvents: {
    registrationId: string;
    status: string;
    opportunity: OpportunityItem & { _id: string };
  }[];
  savedOpportunities: OpportunityItem[];
  recentNotifications: NotificationItem[];
  talentAssessment: TalentAssessmentData | null;
  stats: {
    registrationsCount: number;
    savedCount: number;
    connectionsCount: number;
    projectsCount: number;
    achievementsCount: number;
    attendedCount: number;
    volunteeringHours: number;
    avgTopMatch: number;
  };
}

export const StudentDashboardPage: React.FC = () => {
  const { addToast } = useToast();
  const { refreshUnreadCount } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await apiRequest<DashboardResponse>('/students/dashboard');
      setData(res);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleSave = async (oppId: string) => {
    try {
      const res = await apiRequest<{ saved: boolean }>(`/opportunities/${oppId}/save`, {
        method: 'POST',
      });
      addToast(res.saved ? 'Opportunity saved' : 'Removed from saved', 'info');
      await loadDashboard();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to update saved item.', 'error');
    }
  };

  const handleQuickRegister = async (oppId: string) => {
    try {
      await apiRequest(`/opportunities/${oppId}/register`, { method: 'POST' });
      addToast('Registered successfully!');
      await Promise.all([loadDashboard(), refreshUnreadCount()]);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Registration failed.', 'error');
    }
  };

  if (loading || !data) {
    return <DashboardSkeleton />;
  }

  const { profile, profileCompletion, recommendedOpportunities, upcomingEvents, savedOpportunities, recentNotifications, stats } = data;
  const firstName = profile.fullName.split(' ')[0];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section
        className="cx-card p-6 sm:p-7"
        style={{
          background:
            'radial-gradient(800px 260px at 100% -20%, rgba(139, 92, 246, 0.25), transparent 65%), var(--cx-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-violet-500/20 text-violet-300">
              <Zap className="w-3.5 h-3.5" />
              Profile {profileCompletion}% complete
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {firstName}
            </h1>
            <p className="text-sm max-w-2xl" style={{ color: 'var(--cx-muted)' }}>
              Recommendations below are computed transparently from your interests (
              {profile.interests.slice(0, 3).join(', ') || 'none selected'}) and goal (
              {profile.careerGoal || 'not set'}).
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/app/explore"
              className="cx-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4" /> Explore Opportunities
            </Link>
            <Link
              to="/app/collaboration"
              className="px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              <Flag className="w-4 h-4" /> Collaboration Hub
            </Link>
            <Link
              to="/app/talent"
              className="px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              <Zap className="w-4 h-4" /> Hidden Talent
            </Link>
          </div>
        </div>
      </section>

      {/* Real DB Participation Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Calendar, value: stats.registrationsCount, label: 'Registrations', to: '/app/portfolio' },
          { icon: Bookmark, value: stats.savedCount, label: 'Saved Opportunities', to: '/app/explore' },
          { icon: Users, value: stats.connectionsCount, label: 'Connections', to: '/app/connections' },
          { icon: Target, value: `${stats.avgTopMatch}%`, label: 'Avg. Top-5 Match', to: '/app/profile' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} to={item.to} className="cx-card p-4 flex items-center gap-3.5 hover:border-violet-500/40">
              <div className="w-11 h-11 rounded-xl grid place-items-center bg-violet-500/15 text-violet-400 shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold leading-none">{item.value}</div>
                <div className="text-xs mt-1" style={{ color: 'var(--cx-muted)' }}>
                  {item.label}
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          <div className="cx-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Recommended for you</h2>
              <Link to="/app/explore" className="text-sm font-semibold cx-grad-text">
                View all
              </Link>
            </div>
            {recommendedOpportunities.length === 0 ? (
              <EmptyState
                icon={Compass}
                title="No approved opportunities yet"
                description="Once organizers publish approved opportunities, your ranked matches will appear here."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendedOpportunities.map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    onToggleSave={handleToggleSave}
                    onQuickRegister={handleQuickRegister}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="cx-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Skills & Interests</h2>
              <Link to="/app/profile" className="text-sm font-semibold cx-grad-text">
                Edit profile
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--cx-muted)' }}>
                  Interests ({profile.interests.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profile.interests.length ? (
                    profile.interests.map((i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-500/30"
                      >
                        {i}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                      No interests added yet.
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--cx-muted)' }}>
                  Skills ({profile.skills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.length ? (
                    profile.skills.map((s) => (
                      <span
                        key={s}
                        className="text-xs px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                      No skills added yet.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="cx-card p-5">
            <h2 className="text-base font-bold mb-3">Upcoming registered events</h2>
            {upcomingEvents.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No upcoming registrations"
                description="Register for an opportunity from Explore to track it here."
                action={
                  <Link to="/app/explore" className="text-xs font-semibold cx-grad-text">
                    Browse opportunities
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((ev) => (
                  <Link
                    key={ev.registrationId}
                    to={`/app/opportunities/${ev.opportunity._id}`}
                    className="cx-card-flat p-3 flex items-center justify-between gap-3 hover:border-violet-500/40"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{ev.opportunity.title}</div>
                      <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                        {new Date(ev.opportunity.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}{' '}
                        · {ev.opportunity.time}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 capitalize">
                      {ev.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="cx-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold">Saved opportunities</h2>
              <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                {stats.savedCount}
              </span>
            </div>
            {savedOpportunities.length === 0 ? (
              <EmptyState
                icon={Bookmark}
                title="Nothing saved yet"
                description="Bookmark opportunities you want to revisit before registration closes."
              />
            ) : (
              <div className="space-y-2.5">
                {savedOpportunities.map((opp) => (
                  <Link
                    key={opp.id}
                    to={`/app/opportunities/${opp.id}`}
                    className="cx-card-flat p-3 flex items-center justify-between gap-2 hover:border-violet-500/40"
                  >
                    <span className="text-sm font-medium truncate">{opp.title}</span>
                    <span className="text-xs shrink-0" style={{ color: 'var(--cx-muted)' }}>
                      {new Date(opp.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="cx-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold">Recent notifications</h2>
              <Link to="/app/notifications" className="text-xs font-semibold cx-grad-text">
                View all
              </Link>
            </div>
            {recentNotifications.length === 0 ? (
              <EmptyState
                icon={Bell}
                title="No notifications"
                description="Updates about matches, connections, and registrations will appear here."
              />
            ) : (
              <div className="space-y-2.5">
                {recentNotifications.map((n) => (
                  <Link
                    key={n._id}
                    to={n.link || '/app/notifications'}
                    className="cx-card-flat p-3 block hover:border-violet-500/40"
                  >
                    <div className={`text-xs ${n.read ? 'font-medium' : 'font-bold'}`}>
                      {n.title}
                    </div>
                    <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--cx-muted)' }}>
                      {n.message}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="cx-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-bold text-base">
              <Award className="w-4 h-4 text-violet-400" />
              Participation Summary
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="cx-card-flat p-2.5">
                <div className="text-lg font-bold">{stats.projectsCount}</div>
                <div className="text-[11px]" style={{ color: 'var(--cx-muted)' }}>Projects</div>
              </div>
              <div className="cx-card-flat p-2.5">
                <div className="text-lg font-bold">{stats.achievementsCount}</div>
                <div className="text-[11px]" style={{ color: 'var(--cx-muted)' }}>Portfolio</div>
              </div>
              <div className="cx-card-flat p-2.5">
                <div className="text-lg font-bold">{stats.volunteeringHours}h</div>
                <div className="text-[11px]" style={{ color: 'var(--cx-muted)' }}>Volunteer</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
