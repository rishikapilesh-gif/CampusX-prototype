import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Download,
  Edit2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { OpportunityItem, OrganizerProfile } from '../types';
import {
  CAREER_GOALS,
  EXPERIENCE_LEVELS,
  INTEREST_CATEGORIES,
  OPPORTUNITY_MODES,
  OPPORTUNITY_TYPES,
  SKILLS_LIST,
} from '../constants/domain';
import { BarChartSvg } from '../components/charts/SvgCharts';
import { Avatar, ConfirmDialog, EmptyState, Modal, SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';

interface OrganizerDashboardResponse {
  profile: OrganizerProfile | null;
  opportunities: OpportunityItem[];
  analytics: {
    totalOpportunities: number;
    activeOpportunities: number;
    totalRegistrations: number;
    attendanceStats: {
      registered: number;
      confirmed: number;
      attended: number;
      cancelled: number;
    };
    categoryDistribution: { category: string; count: number }[];
    registrationDistribution: {
      opportunityId: string;
      title: string;
      registered: number;
      totalSeats: number;
    }[];
  };
}

interface ParticipantItem {
  registrationId: string;
  studentId: string;
  studentName: string;
  department: string;
  academicYear: string;
  section: string;
  avatarHue: number;
  status: string;
}

export const OrganizerDashboardPage: React.FC = () => {
  const { addToast } = useToast();

  const [data, setData] = useState<OrganizerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Create / Edit Modal
  const [oppModalOpen, setOppModalOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<OpportunityItem | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('Workshop');
  const [experienceLevel, setExperienceLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    'Beginner'
  );
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00 AM');
  const [durationHours, setDurationHours] = useState(3);
  const [registrationDeadline, setRegistrationDeadline] = useState('');
  const [mode, setMode] = useState<'On-Campus' | 'Nearby' | 'Online'>('On-Campus');
  const [venue, setVenue] = useState('');
  const [address, setAddress] = useState('Sri Eshwar College of Engineering, Coimbatore');
  const [city, setCity] = useState('Coimbatore');
  const [totalSeats, setTotalSeats] = useState(50);
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [relevantGoals, setRelevantGoals] = useState<string[]>([]);

  // Participants Modal
  const [regsModalOpp, setRegsModalOpp] = useState<{ id: string; title: string } | null>(null);
  const [participants, setParticipants] = useState<ParticipantItem[]>([]);
  const [regsLoading, setRegsLoading] = useState(false);

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState<OpportunityItem | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<OrganizerDashboardResponse>('/organizer/dashboard');
      setData(res);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load organizer console.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const openCreateModal = () => {
    setEditingOpp(null);
    const future = new Date();
    future.setDate(future.getDate() + 10);
    const dl = new Date();
    dl.setDate(dl.getDate() + 7);
    setTitle('');
    setDescription('');
    setCategory('Workshop');
    setExperienceLevel('Beginner');
    setDate(future.toISOString().slice(0, 10));
    setRegistrationDeadline(dl.toISOString().slice(0, 10));
    setTime('10:00 AM');
    setDurationHours(3);
    setMode('On-Campus');
    setVenue('Innovation Lab, CS Block');
    setAddress('Sri Eshwar College of Engineering, Coimbatore');
    setCity('Coimbatore');
    setTotalSeats(50);
    setRequiredSkills([]);
    setTags(['AI and Machine Learning']);
    setRelevantGoals([CAREER_GOALS[0].id]);
    setOppModalOpen(true);
  };

  const openEditModal = (opp: OpportunityItem) => {
    setEditingOpp(opp);
    setTitle(opp.title);
    setDescription(opp.description);
    setCategory(opp.category);
    setExperienceLevel(opp.experienceLevel);
    setDate(new Date(opp.date).toISOString().slice(0, 10));
    setRegistrationDeadline(new Date(opp.registrationDeadline).toISOString().slice(0, 10));
    setTime(opp.time);
    setDurationHours(opp.durationHours);
    setMode(opp.mode);
    setVenue(opp.venue);
    setAddress(opp.address);
    setCity(opp.city);
    setTotalSeats(opp.totalSeats);
    setRequiredSkills(opp.requiredSkills || []);
    setTags(opp.tags || []);
    setRelevantGoals(opp.relevantGoals || []);
    setOppModalOpen(true);
  };

  const handleSaveOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tags.length === 0) {
      addToast('Select at least one topic tag.', 'error');
      return;
    }

    const payload = {
      title,
      description,
      category,
      experienceLevel,
      date,
      time,
      durationHours,
      registrationDeadline,
      mode,
      venue,
      address,
      city,
      totalSeats,
      requiredSkills,
      tags,
      relevantGoals,
    };

    try {
      if (editingOpp) {
        await apiRequest(`/organizer/opportunities/${editingOpp.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        addToast('Opportunity updated');
      } else {
        await apiRequest('/organizer/opportunities', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        addToast('Opportunity submitted for admin approval');
      }
      setOppModalOpen(false);
      loadDashboard();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to save opportunity.', 'error');
    }
  };

  const handleDeleteOpportunity = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/organizer/opportunities/${deleteTarget.id}`, { method: 'DELETE' });
      addToast('Opportunity deleted', 'info');
      setDeleteTarget(null);
      loadDashboard();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to delete opportunity.', 'error');
    }
  };

  const openParticipants = async (opp: OpportunityItem) => {
    setRegsModalOpp({ id: opp.id, title: opp.title });
    setRegsLoading(true);
    try {
      const res = await apiRequest<{ participants: ParticipantItem[] }>(
        `/organizer/opportunities/${opp.id}/registrations`
      );
      setParticipants(res.participants);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load participants.', 'error');
    } finally {
      setRegsLoading(false);
    }
  };

  const updateParticipantStatus = async (
    regId: string,
    status: 'confirmed' | 'attended' | 'removed'
  ) => {
    if (!regsModalOpp) return;
    try {
      await apiRequest(`/organizer/registrations/${regId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      addToast(
        status === 'attended'
          ? 'Marked attended — verified record added to student portfolio!'
          : `Participant status updated to ${status}`
      );
      const res = await apiRequest<{ participants: ParticipantItem[] }>(
        `/organizer/opportunities/${regsModalOpp.id}/registrations`
      );
      setParticipants(res.participants);
      loadDashboard();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to update status.', 'error');
    }
  };

  const exportCsv = () => {
    if (!regsModalOpp) return;
    const rows = [
      ['Name', 'Department', 'Year', 'Status'],
      ...participants.map((p) => [p.studentName, p.department, p.academicYear, p.status]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${regsModalOpp.title.replace(/\W+/g, '-')}-participants.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Participant CSV exported');
  };

  const toggle = (list: string[], setter: (v: string[]) => void, val: string) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  if (loading || !data) {
    return <SkeletonBlock className="h-96" />;
  }

  const { profile, opportunities, analytics } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Organizer Console
            </h1>
            {profile?.verified ? (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified
              </span>
            ) : (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                Pending verification
              </span>
            )}
          </div>
          <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
            {profile?.organizationName || 'Your Organization'} · Create listings, manage seats, and
            verify student attendance.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="cx-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" /> Create Opportunity
        </button>
      </div>

      {/* Analytics KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Total Opportunities', analytics.totalOpportunities],
          ['Active Approved', analytics.activeOpportunities],
          ['Total Registrations', analytics.totalRegistrations],
          ['Attended Verified', analytics.attendanceStats.attended],
        ].map(([label, val]) => (
          <div key={String(label)} className="cx-card p-5">
            <div className="text-2xl font-extrabold">{val}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--cx-muted)' }}>
              {label}
            </div>
          </div>
        ))}
      </section>

      {/* Real DB Analytics Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="cx-card p-6 lg:col-span-2 space-y-3">
          <h2 className="text-base font-bold">Registrations by Opportunity</h2>
          {analytics.registrationDistribution.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--cx-muted)' }}>
              Create an opportunity to see live registration counts.
            </p>
          ) : (
            <BarChartSvg
              items={analytics.registrationDistribution.slice(0, 7).map((r) => ({
                label: r.title,
                value: r.registered,
              }))}
            />
          )}
        </div>

        <div className="cx-card p-6 space-y-4">
          <h2 className="text-base font-bold">Category & Attendance Mix</h2>
          <div className="space-y-2 text-xs">
            <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--cx-muted)' }}>
              Categories
            </div>
            {analytics.categoryDistribution.length === 0 ? (
              <p style={{ color: 'var(--cx-muted)' }}>No opportunities yet.</p>
            ) : (
              analytics.categoryDistribution.map((c) => (
                <div key={c.category} className="flex justify-between cx-card-flat px-3 py-2">
                  <span>{c.category}</span>
                  <span className="font-bold">{c.count}</span>
                </div>
              ))
            )}
          </div>
          <div className="space-y-2 text-xs pt-2 border-t" style={{ borderColor: 'var(--cx-border)' }}>
            <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--cx-muted)' }}>
              Attendance Breakdown
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="cx-card-flat p-2.5">
                <div className="font-bold text-sm">{analytics.attendanceStats.registered}</div>
                <div style={{ color: 'var(--cx-muted)' }}>Registered</div>
              </div>
              <div className="cx-card-flat p-2.5">
                <div className="font-bold text-sm">{analytics.attendanceStats.confirmed}</div>
                <div style={{ color: 'var(--cx-muted)' }}>Confirmed</div>
              </div>
              <div className="cx-card-flat p-2.5">
                <div className="font-bold text-sm text-emerald-400">
                  {analytics.attendanceStats.attended}
                </div>
                <div style={{ color: 'var(--cx-muted)' }}>Attended</div>
              </div>
              <div className="cx-card-flat p-2.5">
                <div className="font-bold text-sm text-amber-400">
                  {analytics.attendanceStats.cancelled}
                </div>
                <div style={{ color: 'var(--cx-muted)' }}>Cancelled</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Opportunities Management Table */}
      <section className="cx-card p-6 space-y-4">
        <h2 className="text-lg font-bold">Your Opportunities</h2>
        {opportunities.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="No opportunities created yet"
            description="Create your first workshop, competition, or club activity."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold"
              >
                Create Opportunity
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr
                  className="border-b text-xs uppercase"
                  style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}
                >
                  <th className="py-2.5 pr-4">Title</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Moderation</th>
                  <th className="py-2.5 pr-4">Seats</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.map((opp) => (
                  <tr key={opp.id} className="border-b" style={{ borderColor: 'var(--cx-border)' }}>
                    <td className="py-3 pr-4">
                      <div className="font-semibold">{opp.title}</div>
                      <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                        {opp.mode} · {opp.venue}
                      </div>
                    </td>
                    <td className="py-3 pr-4">{opp.category}</td>
                    <td className="py-3 pr-4" style={{ color: 'var(--cx-muted)' }}>
                      {new Date(opp.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                          opp.approvalStatus === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : opp.approvalStatus === 'rejected'
                            ? 'bg-red-500/15 text-red-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {opp.approvalStatus}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      {opp.registeredCount} / {opp.totalSeats}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openParticipants(opp)}
                          className="px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1"
                          style={{
                            borderColor: 'var(--cx-border)',
                            backgroundColor: 'var(--cx-card-secondary)',
                          }}
                        >
                          <Users className="w-3.5 h-3.5" /> Participants
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(opp)}
                          aria-label={`Edit ${opp.title}`}
                          className="p-1.5 rounded-lg border"
                          style={{ borderColor: 'var(--cx-border)' }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(opp)}
                          aria-label={`Delete ${opp.title}`}
                          className="p-1.5 rounded-lg border border-red-400/30 text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create / Edit Opportunity Modal */}
      <Modal
        open={oppModalOpen}
        title={editingOpp ? 'Edit Opportunity' : 'Create Opportunity'}
        wide
        onClose={() => setOppModalOpen(false)}
      >
        <form onSubmit={handleSaveOpportunity} className="space-y-4">
          <div>
            <label htmlFor="opp-title" className="block text-sm font-semibold mb-1">
              Title
            </label>
            <input
              id="opp-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="cx-input"
            />
          </div>

          <div>
            <label htmlFor="opp-desc" className="block text-sm font-semibold mb-1">
              Description
            </label>
            <textarea
              id="opp-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="cx-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="opp-cat" className="block text-sm font-semibold mb-1">
                Category
              </label>
              <select
                id="opp-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="cx-input"
              >
                {OPPORTUNITY_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="opp-lvl" className="block text-sm font-semibold mb-1">
                Experience Level
              </label>
              <select
                id="opp-lvl"
                value={experienceLevel}
                onChange={(e) =>
                  setExperienceLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                }
                className="cx-input"
              >
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="opp-mode" className="block text-sm font-semibold mb-1">
                Mode
              </label>
              <select
                id="opp-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'On-Campus' | 'Nearby' | 'Online')}
                className="cx-input"
              >
                {OPPORTUNITY_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="opp-date" className="block text-sm font-semibold mb-1">
                Event Date
              </label>
              <input
                id="opp-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="cx-input"
              />
            </div>
            <div>
              <label htmlFor="opp-dl" className="block text-sm font-semibold mb-1">
                Deadline
              </label>
              <input
                id="opp-dl"
                type="date"
                required
                value={registrationDeadline}
                onChange={(e) => setRegistrationDeadline(e.target.value)}
                className="cx-input"
              />
            </div>
            <div>
              <label htmlFor="opp-time" className="block text-sm font-semibold mb-1">
                Time
              </label>
              <input
                id="opp-time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="cx-input"
              />
            </div>
            <div>
              <label htmlFor="opp-seats" className="block text-sm font-semibold mb-1">
                Total Seats
              </label>
              <input
                id="opp-seats"
                type="number"
                min={1}
                required
                value={totalSeats}
                onChange={(e) => setTotalSeats(Number(e.target.value))}
                className="cx-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="opp-venue" className="block text-sm font-semibold mb-1">
                Venue / Platform
              </label>
              <input
                id="opp-venue"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="cx-input"
              />
            </div>
            <div>
              <label htmlFor="opp-addr" className="block text-sm font-semibold mb-1">
                Address
              </label>
              <input
                id="opp-addr"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="cx-input"
              />
            </div>
            <div>
              <label htmlFor="opp-hours" className="block text-sm font-semibold mb-1">
                Duration (hours)
              </label>
              <input
                id="opp-hours"
                type="number"
                min={1}
                required
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="cx-input"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold mb-1.5">Topic tags</span>
            <div className="flex flex-wrap gap-1.5">
              {INTEREST_CATEGORIES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggle(tags, setTags, t)}
                  className={`px-2.5 py-1 rounded-full text-xs border ${
                    tags.includes(t)
                      ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                      : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold mb-1.5">Required skills</span>
            <div className="flex flex-wrap gap-1.5">
              {SKILLS_LIST.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => toggle(requiredSkills, setRequiredSkills, sk)}
                  className={`px-2.5 py-1 rounded-full text-xs border ${
                    requiredSkills.includes(sk)
                      ? 'bg-sky-500/20 border-sky-400 text-[var(--cx-text)]'
                      : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                  }`}
                >
                  {sk}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold mb-1.5">Relevant career goals</span>
            <div className="flex flex-wrap gap-1.5">
              {CAREER_GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => toggle(relevantGoals, setRelevantGoals, g.id)}
                  className={`px-2.5 py-1 rounded-full text-xs border ${
                    relevantGoals.includes(g.id)
                      ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                      : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                  }`}
                >
                  {g.id}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOppModalOpen(false)}
              className="px-4 py-2 rounded-xl border text-sm"
              style={{ borderColor: 'var(--cx-border)' }}
            >
              Cancel
            </button>
            <button type="submit" className="cx-btn-primary px-5 py-2 rounded-xl text-sm font-semibold">
              {editingOpp ? 'Save changes' : 'Submit for approval'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Participants Modal */}
      <Modal
        open={Boolean(regsModalOpp)}
        title={`Participants · ${regsModalOpp?.title || ''}`}
        wide
        onClose={() => setRegsModalOpp(null)}
      >
        {regsLoading ? (
          <SkeletonBlock className="h-40" />
        ) : participants.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--cx-muted)' }}>
            No students have registered for this opportunity yet.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr
                    className="border-b text-xs uppercase"
                    style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}
                  >
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((p) => (
                    <tr key={p.registrationId} className="border-b" style={{ borderColor: 'var(--cx-border)' }}>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={p.studentName} hue={p.avatarHue} size={32} />
                          <div>
                            <div className="font-semibold text-xs">{p.studentName}</div>
                            <div className="text-[11px]" style={{ color: 'var(--cx-muted)' }}>
                              {p.department} · {p.academicYear}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="text-xs font-semibold capitalize px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300">
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateParticipantStatus(p.registrationId, 'confirmed')}
                            className="px-2.5 py-1 rounded-lg border text-xs"
                            style={{ borderColor: 'var(--cx-border)' }}
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => updateParticipantStatus(p.registrationId, 'attended')}
                            className="cx-btn-primary px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Attended
                          </button>
                          {p.status !== 'removed' && (
                            <button
                              type="button"
                              onClick={() => updateParticipantStatus(p.registrationId, 'removed')}
                              className="px-2.5 py-1 rounded-lg border border-red-400/30 text-red-400 text-xs"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={exportCsv}
                className="px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5"
                style={{ borderColor: 'var(--cx-border)' }}
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete opportunity?"
        message={`Delete "${deleteTarget?.title || ''}"? Registered students will be notified.`}
        confirmLabel="Delete"
        onConfirm={handleDeleteOpportunity}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
