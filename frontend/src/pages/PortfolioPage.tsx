import React, { useCallback, useEffect, useState } from 'react';
import { Award, Edit2, Plus, Printer, ShieldCheck, Trash2 } from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { AchievementItem, ProjectItem, StudentProfile } from '../types';
import { ACHIEVEMENT_CATEGORIES, SKILLS_LIST } from '../constants/domain';
import { Avatar, ConfirmDialog, EmptyState, Modal, SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';

interface PortfolioResponse {
  profile: StudentProfile;
  achievements: AchievementItem[];
  projects: ProjectItem[];
  participationHistory: {
    registrationId: string;
    opportunityId: string;
    title: string;
    category: string;
    organizerName: string;
    date: string;
    durationHours: number;
    status: string;
  }[];
  demonstratedSkills: string[];
  stats: {
    workshopsCount: number;
    competitionsCount: number;
    projectsCount: number;
    clubsCount: number;
    certificatesCount: number;
    totalAchievements: number;
    verifiedCount: number;
    selfReportedCount: number;
    verifiedVolunteeringHours: number;
    totalVolunteeringHours: number;
  };
}

export const PortfolioPage: React.FC = () => {
  const { addToast } = useToast();
  const [data, setData] = useState<PortfolioResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(ACHIEVEMENT_CATEGORIES[0]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [hours, setHours] = useState(0);
  const [skills, setSkills] = useState<string[]>([]);

  const [deleteTarget, setDeleteTarget] = useState<AchievementItem | null>(null);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<PortfolioResponse>('/portfolio');
      setData(res);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load portfolio.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setCategory(ACHIEVEMENT_CATEGORIES[0]);
    setDate(new Date().toISOString().slice(0, 10));
    setDescription('');
    setHours(0);
    setSkills([]);
    setModalOpen(true);
  };

  const openEditModal = (a: AchievementItem) => {
    setEditingId(a._id);
    setTitle(a.title);
    setCategory(a.category);
    setDate(new Date(a.date).toISOString().slice(0, 10));
    setDescription(a.description);
    setHours(a.hours || 0);
    setSkills(a.skills || []);
    setModalOpen(true);
  };

  const saveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { title, category, date, description, hours, skills };
    try {
      if (editingId) {
        await apiRequest(`/portfolio/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        addToast('Achievement updated');
      } else {
        await apiRequest('/portfolio', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        addToast('Achievement added to your portfolio');
      }
      setModalOpen(false);
      loadPortfolio();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to save achievement.', 'error');
    }
  };

  const deleteRecord = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/portfolio/${deleteTarget._id}`, { method: 'DELETE' });
      addToast('Record deleted', 'info');
      setDeleteTarget(null);
      loadPortfolio();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to delete record.', 'error');
    }
  };

  if (loading || !data) {
    return <SkeletonBlock className="h-96" />;
  }

  const { profile, achievements, participationHistory, demonstratedSkills, stats } = data;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Experience Portfolio
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
            Distinguishes organizer-verified participation from self-reported achievements. Print or
            save as PDF anytime.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={openAddModal}
            className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Achievement
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl border text-sm font-semibold inline-flex items-center gap-2"
            style={{
              borderColor: 'var(--cx-border)',
              backgroundColor: 'var(--cx-card-secondary)',
            }}
          >
            <Printer className="w-4 h-4" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Header Summary */}
      <section className="cx-card p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <Avatar name={profile.fullName} hue={profile.avatarHue} size={76} />
        <div className="flex-1 space-y-1">
          <h2 className="text-2xl font-extrabold">{profile.fullName}</h2>
          <p className="text-sm" style={{ color: 'var(--cx-muted)' }}>
            {profile.department} · {profile.academicYear}
            {profile.section ? ` · Section ${profile.section}` : ''} · {profile.college}
          </p>
          <p className="text-xs pt-1" style={{ color: 'var(--cx-muted)' }}>
            Career Focus: <strong style={{ color: 'var(--cx-text)' }}>{profile.careerGoal || 'Exploring'}</strong> ·{' '}
            {stats.verifiedCount} organizer-verified records · {stats.selfReportedCount} self-reported records
          </p>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ['Workshops', stats.workshopsCount],
          ['Competitions / Hackathons', stats.competitionsCount],
          ['Projects', stats.projectsCount],
          ['Verified Volunteer Hours', `${stats.verifiedVolunteeringHours}h`],
        ].map(([label, val]) => (
          <div key={String(label)} className="cx-card p-4">
            <div className="text-2xl font-extrabold">{val}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--cx-muted)' }}>
              {label}
            </div>
          </div>
        ))}
      </section>

      {/* Skills demonstrated */}
      <section className="cx-card p-6 space-y-3">
        <h3 className="text-base font-bold">Skills Demonstrated</h3>
        <div className="flex flex-wrap gap-2">
          {demonstratedSkills.length ? (
            demonstratedSkills.map((s) => (
              <span
                key={s}
                className="text-xs px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30"
              >
                {s}
              </span>
            ))
          ) : (
            <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
              Add skills in your profile or achievement entries.
            </span>
          )}
        </div>
      </section>

      {/* Achievements & Verified Records */}
      <section className="cx-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Achievements, Certificates & Verified Participation</h3>
          <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
            {achievements.length} records
          </span>
        </div>

        {achievements.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No records yet"
            description="Add a personal achievement or attend an organizer-hosted opportunity."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((a) => {
              const isVerified = a.verificationStatus === 'organizer-verified';
              return (
                <div key={a._id} className="cx-card-flat p-4 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
                      {a.category}
                    </span>
                    {isVerified ? (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Organizer-verified
                      </span>
                    ) : (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                        Self-reported
                      </span>
                    )}
                  </div>

                  <div className="font-bold text-sm">{a.title}</div>
                  {a.description && (
                    <p className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                      {a.description}
                    </p>
                  )}

                  {a.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {a.skills.map((s) => (
                        <span
                          key={s}
                          className="text-[11px] px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: 'var(--cx-card)', color: 'var(--cx-muted)' }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-2 flex items-center justify-between text-xs" style={{ color: 'var(--cx-muted)' }}>
                    <span>
                      {new Date(a.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                      {a.hours > 0 ? ` · ${a.hours}h` : ''}
                      {a.verifiedByOrganizerName ? ` · Verified by ${a.verifiedByOrganizerName}` : ''}
                    </span>

                    {!isVerified && (
                      <div className="no-print flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(a)}
                          aria-label="Edit record"
                          className="p-1.5 rounded-lg border"
                          style={{ borderColor: 'var(--cx-border)' }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(a)}
                          aria-label="Delete record"
                          className="p-1.5 rounded-lg border border-red-400/30 text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Participation History Table */}
      <section className="cx-card p-6 space-y-4">
        <h3 className="text-lg font-bold">Event Registration & Attendance History</h3>
        {participationHistory.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--cx-muted)' }}>
            No registrations recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b text-xs uppercase" style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}>
                  <th className="py-2.5 pr-4">Opportunity</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Organizer</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {participationHistory.map((item) => (
                  <tr key={item.registrationId} className="border-b" style={{ borderColor: 'var(--cx-border)' }}>
                    <td className="py-3 pr-4 font-semibold">{item.title}</td>
                    <td className="py-3 pr-4">{item.category}</td>
                    <td className="py-3 pr-4" style={{ color: 'var(--cx-muted)' }}>
                      {item.organizerName}
                    </td>
                    <td className="py-3 pr-4" style={{ color: 'var(--cx-muted)' }}>
                      {new Date(item.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                          item.status === 'attended'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : item.status === 'removed'
                            ? 'bg-red-500/15 text-red-400'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Self-Reported Record' : 'Add Self-Reported Achievement'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={saveRecord} className="space-y-4">
          <div>
            <label htmlFor="ach-title" className="block text-sm font-semibold mb-1">
              Title
            </label>
            <input
              id="ach-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="cx-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ach-cat" className="block text-sm font-semibold mb-1">
                Category
              </label>
              <select
                id="ach-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="cx-input"
              >
                {ACHIEVEMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ach-date" className="block text-sm font-semibold mb-1">
                Date
              </label>
              <input
                id="ach-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="cx-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ach-hours" className="block text-sm font-semibold mb-1">
              Hours (for volunteering / workshops)
            </label>
            <input
              id="ach-hours"
              type="number"
              min={0}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="cx-input"
            />
          </div>

          <div>
            <label htmlFor="ach-desc" className="block text-sm font-semibold mb-1">
              Description
            </label>
            <textarea
              id="ach-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="cx-input"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold mb-1.5">Skills demonstrated</span>
            <div className="flex flex-wrap gap-1.5">
              {SKILLS_LIST.map((sk) => {
                const active = skills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() =>
                      setSkills((prev) =>
                        prev.includes(sk) ? prev.filter((x) => x !== sk) : [...prev, sk]
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-xs border ${
                      active
                        ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                        : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border text-sm"
              style={{ borderColor: 'var(--cx-border)' }}
            >
              Cancel
            </button>
            <button type="submit" className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold">
              Save record
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete portfolio record?"
        message={`Remove "${deleteTarget?.title || ''}" from your portfolio?`}
        confirmLabel="Delete"
        onConfirm={deleteRecord}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
