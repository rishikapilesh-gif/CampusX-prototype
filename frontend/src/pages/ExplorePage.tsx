import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { OpportunityItem } from '../types';
import { OPPORTUNITY_MODES, OPPORTUNITY_TYPES, SKILLS_LIST } from '../constants/domain';
import { OpportunityCard } from '../components/opportunities/OpportunityCard';
import { EmptyState, SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const ExplorePage: React.FC = () => {
  const { user, refreshUnreadCount } = useAuth();
  const { addToast } = useToast();

  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [skill, setSkill] = useState('');
  const [date, setDate] = useState('any');
  const [mode, setMode] = useState('any');
  const [sort, setSort] = useState('match');
  const [savedOnly, setSavedOnly] = useState(false);
  const [hideFull, setHideFull] = useState(false);

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        category,
        skill,
        date,
        mode,
        sort,
        saved: String(savedOnly),
        hideFull: String(hideFull),
      });
      const res = await apiRequest<{ opportunities: OpportunityItem[] }>(
        `/opportunities?${params.toString()}`
      );
      setOpportunities(res.opportunities);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load opportunities.', 'error');
    } finally {
      setLoading(false);
    }
  }, [q, category, skill, date, mode, sort, savedOnly, hideFull, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOpportunities();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchOpportunities]);

  const clearFilters = () => {
    setQ('');
    setCategory('All');
    setSkill('');
    setDate('any');
    setMode('any');
    setSort('match');
    setSavedOnly(false);
    setHideFull(false);
  };

  const handleToggleSave = async (id: string) => {
    try {
      const res = await apiRequest<{ saved: boolean }>(`/opportunities/${id}/save`, {
        method: 'POST',
      });
      addToast(res.saved ? 'Opportunity saved' : 'Removed from saved', 'info');
      fetchOpportunities();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Could not update saved state.', 'error');
    }
  };

  const handleQuickRegister = async (id: string) => {
    try {
      await apiRequest(`/opportunities/${id}/register`, { method: 'POST' });
      addToast('Registered successfully!');
      await Promise.all([fetchOpportunities(), refreshUnreadCount()]);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Could not register.', 'error');
    }
  };

  const isStudent = user?.role === 'student';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Explore Opportunities
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
            {opportunities.length} approved opportunities ·{' '}
            {isStudent ? 'ranked by your six-factor match score' : 'public student feed'}
          </p>
        </div>
        <button
          type="button"
          onClick={clearFilters}
          className="px-3.5 py-2 rounded-xl border text-xs font-semibold self-start"
          style={{
            borderColor: 'var(--cx-border)',
            backgroundColor: 'var(--cx-card-secondary)',
          }}
        >
          Clear filters
        </button>
      </div>

      {/* Filters */}
      <div className="cx-card p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--cx-muted)' }}
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, organizer, skill, or venue..."
              aria-label="Search opportunities"
              className="cx-input pl-10"
            />
          </div>

          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            aria-label="Filter by skill"
            className="cx-input"
          >
            <option value="">All skills</option>
            {SKILLS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Filter by date"
            className="cx-input"
          >
            <option value="any">Any date</option>
            <option value="today">Today</option>
            <option value="week">Next 7 days</option>
            <option value="month">Next 31 days</option>
          </select>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            aria-label="Filter by mode"
            className="cx-input"
          >
            <option value="any">All modes</option>
            {OPPORTUNITY_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', ...OPPORTUNITY_TYPES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium border ${
                category === cat
                  ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                  : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
              }`}
            >
              {cat}
            </button>
          ))}

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {isStudent && (
              <button
                type="button"
                onClick={() => setSavedOnly((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-medium border ${
                  savedOnly
                    ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                    : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                }`}
              >
                Saved only
              </button>
            )}
            <button
              type="button"
              onClick={() => setHideFull((v) => !v)}
              className={`px-3 py-1 rounded-full text-xs font-medium border ${
                hideFull
                  ? 'bg-sky-500/20 border-sky-400 text-[var(--cx-text)]'
                  : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
              }`}
            >
              Hide full
            </button>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort opportunities"
              className="px-3 py-1 rounded-xl border text-xs font-medium"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              <option value="match">Sort: Best match</option>
              <option value="soon">Sort: Upcoming date</option>
              <option value="deadline">Sort: Deadline</option>
              <option value="seats">Sort: Fewest seats</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
        </div>
      ) : opportunities.length === 0 ? (
        <div className="cx-card p-6">
          <EmptyState
            icon={Search}
            title="No matching opportunities"
            description="Try removing a filter or broadening your search terms."
            action={
              <button
                type="button"
                onClick={clearFilters}
                className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold"
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {opportunities.map((opp) => (
            <OpportunityCard
              key={opp.id}
              opportunity={opp}
              onToggleSave={isStudent ? handleToggleSave : undefined}
              onQuickRegister={isStudent ? handleQuickRegister : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
};
