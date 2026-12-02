import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { OpportunityItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog, MatchRing, Modal, SkeletonBlock } from '../components/ui/Common';

export const OpportunityDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, refreshUnreadCount } = useAuth();
  const { addToast } = useToast();

  const [opportunity, setOpportunity] = useState<OpportunityItem | null>(null);
  const [similar, setSimilar] = useState<OpportunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate or outdated listing');
  const [reportDetails, setReportDetails] = useState('');

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiRequest<{
        opportunity: OpportunityItem;
        similarOpportunities: OpportunityItem[];
      }>(`/opportunities/${id}`);
      setOpportunity(res.opportunity);
      setSimilar(res.similarOpportunities || []);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Opportunity not found.', 'error');
      setOpportunity(null);
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleRegister = async () => {
    if (!id) return;
    setBusy(true);
    try {
      await apiRequest(`/opportunities/${id}/register`, { method: 'POST' });
      addToast('Registration confirmed!');
      await Promise.all([loadDetail(), refreshUnreadCount()]);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to register.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!id) return;
    setBusy(true);
    try {
      await apiRequest(`/opportunities/${id}/register`, { method: 'DELETE' });
      addToast('Registration cancelled', 'info');
      setConfirmCancelOpen(false);
      await loadDetail();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to cancel registration.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSave = async () => {
    if (!id) return;
    try {
      const res = await apiRequest<{ saved: boolean }>(`/opportunities/${id}/save`, {
        method: 'POST',
      });
      addToast(res.saved ? 'Saved to your list' : 'Removed from saved', 'info');
      await loadDetail();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to update saved state.', 'error');
    }
  };

  const handleDownloadIcs = () => {
    if (!opportunity) return;
    const dateStr = new Date(opportunity.date).toISOString().slice(0, 10).replace(/-/g, '');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CampusX//EN',
      'BEGIN:VEVENT',
      `UID:${opportunity.id}@campusx`,
      `DTSTART;VALUE=DATE:${dateStr}`,
      `SUMMARY:${opportunity.title}`,
      `LOCATION:${opportunity.venue}, ${opportunity.address}`,
      `DESCRIPTION:${opportunity.description.replace(/\n/g, ' ')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${opportunity.title.replace(/\W+/g, '-')}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Calendar invite downloaded');
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opportunity) return;
    try {
      await apiRequest('/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'opportunity',
          targetId: opportunity.id,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      addToast('Report submitted for admin review', 'info');
      setReportOpen(false);
      setReportDetails('');
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to submit report.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonBlock className="h-44" />
        <SkeletonBlock className="h-80" />
      </div>
    );
  }

  if (!opportunity) {
    return (
      <div className="cx-card p-8 text-center space-y-3">
        <h1 className="text-xl font-bold">Opportunity not found</h1>
        <Link to="/app/explore" className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold inline-block">
          Back to Explore
        </Link>
      </div>
    );
  }

  const isStudent = user?.role === 'student';
  const deadlinePassed =
    new Date(opportunity.registrationDeadline) < new Date(new Date().setHours(0, 0, 0, 0));
  const isFull = opportunity.availableSeats <= 0;
  const regStatus = opportunity.registrationStatus;
  const isRegistered =
    Boolean(regStatus) && regStatus !== 'cancelled' && regStatus !== 'removed';
  const seatFillPercent = Math.round(
    ((opportunity.totalSeats - opportunity.availableSeats) / Math.max(1, opportunity.totalSeats)) *
      100
  );

  return (
    <div className="space-y-6">
      <Link
        to="/app/explore"
        className="inline-flex items-center gap-2 text-sm font-medium"
        style={{ color: 'var(--cx-muted)' }}
      >
        <ArrowLeft className="w-4 h-4" /> Back to Explore
      </Link>

      {/* Header Card */}
      <section className="cx-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-violet-500/20 text-violet-300">
                {opportunity.category}
              </span>
              <span
                className="text-xs px-2.5 py-1 rounded-full border"
                style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}
              >
                {opportunity.experienceLevel}
              </span>
              <span
                className="text-xs px-2.5 py-1 rounded-full border"
                style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}
              >
                {opportunity.mode}
              </span>
              {isRegistered && (
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 capitalize">
                  Status: {regStatus}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {opportunity.title}
            </h1>

            <p className="text-sm flex items-center gap-1.5" style={{ color: 'var(--cx-muted)' }}>
              Organized by <strong style={{ color: 'var(--cx-text)' }}>{opportunity.organizerName}</strong>
              {opportunity.organizerVerified && (
                <ShieldCheck className="w-4 h-4 text-[#38BDF8]" aria-label="Verified organizer" />
              )}
            </p>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm pt-1" style={{ color: 'var(--cx-muted)' }}>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {new Date(opportunity.date).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {opportunity.time} · {opportunity.durationHours}h
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {opportunity.venue} ({opportunity.address})
              </span>
            </div>
          </div>

          {isStudent && opportunity.recommendation && (
            <div className="flex flex-col items-center shrink-0">
              <MatchRing score={opportunity.recommendation.overallScore} size="lg" />
              <span className="text-xs mt-2" style={{ color: 'var(--cx-muted)' }}>
                Match Score
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {isStudent &&
            (isRegistered ? (
              regStatus !== 'attended' && (
                <button
                  type="button"
                  onClick={() => setConfirmCancelOpen(true)}
                  className="px-4 py-2.5 rounded-xl border border-red-400/40 bg-red-500/10 text-red-400 text-sm font-semibold inline-flex items-center gap-2"
                >
                  <X className="w-4 h-4" /> Cancel registration
                </button>
              )
            ) : (
              <button
                type="button"
                disabled={busy || isFull || deadlinePassed || regStatus === 'removed'}
                onClick={handleRegister}
                className="cx-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isFull
                  ? 'Seats full'
                  : deadlinePassed
                  ? 'Registration closed'
                  : regStatus === 'removed'
                  ? 'Removed by organizer'
                  : busy
                  ? 'Registering...'
                  : 'Register now'}
              </button>
            ))}

          {isStudent && (
            <button
              type="button"
              onClick={handleToggleSave}
              className="px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2"
              style={{
                borderColor: opportunity.isSaved ? 'var(--cx-accent)' : 'var(--cx-border)',
                backgroundColor: opportunity.isSaved
                  ? 'rgba(139, 92, 246, 0.16)'
                  : 'var(--cx-card-secondary)',
              }}
            >
              <Bookmark className="w-4 h-4" fill={opportunity.isSaved ? 'currentColor' : 'none'} />
              {opportunity.isSaved ? 'Saved' : 'Save'}
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadIcs}
            className="px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2"
            style={{
              borderColor: 'var(--cx-border)',
              backgroundColor: 'var(--cx-card-secondary)',
            }}
          >
            <Calendar className="w-4 h-4" /> Add to calendar
          </button>

          {opportunity.openStreetMapUrl && (
            <a
              href={opportunity.openStreetMapUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              <ExternalLink className="w-4 h-4" /> OpenStreetMap
            </a>
          )}

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="ml-auto px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 opacity-75 hover:opacity-100"
            style={{ color: 'var(--cx-muted)' }}
          >
            <Flag className="w-3.5 h-3.5" /> Report
          </button>
        </div>
      </section>

      {/* Main Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="cx-card p-6 space-y-4">
            <h2 className="text-lg font-bold">About this opportunity</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--cx-muted)' }}>
              {opportunity.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t" style={{ borderColor: 'var(--cx-border)' }}>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--cx-muted)' }}>
                  Required skills
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {opportunity.requiredSkills.length ? (
                    opportunity.requiredSkills.map((sk) => (
                      <span
                        key={sk}
                        className="text-xs px-2.5 py-1 rounded-full"
                        style={{ backgroundColor: 'var(--cx-card-secondary)' }}
                      >
                        {sk}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                      Open to beginners — no strict prerequisites
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--cx-muted)' }}>
                  Topics & Interests
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {opportunity.tags.map((t) => (
                    <span
                      key={t}
                      className="text-xs px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {isStudent && opportunity.recommendation && (
            <div className="cx-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Why this matches you</h2>
                <span className="text-sm font-bold px-3 py-1 rounded-full bg-violet-500/20 text-violet-300">
                  {opportunity.recommendation.overallScore} / 100
                </span>
              </div>
              <div
                className="p-3.5 rounded-xl border-l-4 text-sm"
                style={{
                  borderLeftColor: 'var(--cx-accent)',
                  backgroundColor: 'var(--cx-card-secondary)',
                }}
              >
                {opportunity.recommendation.explanation}
              </div>
              <div className="space-y-4">
                {opportunity.recommendation.factors.map((f) => (
                  <div key={f.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">
                        {f.label}{' '}
                        <span className="text-xs font-normal" style={{ color: 'var(--cx-muted)' }}>
                          (Weight {f.weightPercent}%)
                        </span>
                      </span>
                      <span className="font-bold">
                        {f.weightedPoints.toFixed(1)} / {f.maxPoints}
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--cx-card-secondary)' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.round(f.normalizedScore * 100)}%`,
                          background: 'var(--cx-gradient)',
                        }}
                      />
                    </div>
                    <p className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                      {f.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="cx-card p-6 space-y-3">
            <h2 className="text-base font-bold">Seats & Registration Deadline</h2>
            <div className="flex items-center justify-between text-sm">
              <span>
                {opportunity.totalSeats - opportunity.availableSeats} of {opportunity.totalSeats} filled
              </span>
              <span className="font-bold">{opportunity.availableSeats} left</span>
            </div>
            <div
              className="h-2 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--cx-card-secondary)' }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: `${seatFillPercent}%`, background: 'var(--cx-gradient)' }}
              />
            </div>
            <div className="text-xs pt-2" style={{ color: 'var(--cx-muted)' }}>
              Deadline:{' '}
              {new Date(opportunity.registrationDeadline).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </div>
          </div>

          <div className="cx-card p-6 space-y-3">
            <h2 className="text-base font-bold">Similar opportunities</h2>
            {similar.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                No similar listings available.
              </p>
            ) : (
              <div className="space-y-2.5">
                {similar.map((s) => (
                  <Link
                    key={s.id}
                    to={`/app/opportunities/${s.id}`}
                    className="cx-card-flat p-3 block hover:border-violet-500/40"
                  >
                    <div className="text-sm font-semibold">{s.title}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--cx-muted)' }}>
                      {s.category} ·{' '}
                      {new Date(s.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Cancel registration?"
        message={`Your seat for "${opportunity.title}" will be released.`}
        confirmLabel="Cancel registration"
        loading={busy}
        onConfirm={handleCancelRegistration}
        onCancel={() => setConfirmCancelOpen(false)}
      />

      <Modal open={reportOpen} title="Report Listing" onClose={() => setReportOpen(false)}>
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label htmlFor="report-reason" className="block text-sm font-semibold mb-1">
              Reason
            </label>
            <select
              id="report-reason"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="cx-input"
            >
              <option>Inaccurate or outdated listing</option>
              <option>Spam or misleading claims</option>
              <option>Inappropriate content</option>
              <option>Duplicate event</option>
            </select>
          </div>
          <div>
            <label htmlFor="report-details" className="block text-sm font-semibold mb-1">
              Additional details
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Explain what administrators should review..."
              className="cx-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="px-4 py-2 rounded-xl border text-sm"
              style={{ borderColor: 'var(--cx-border)' }}
            >
              Cancel
            </button>
            <button type="submit" className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold">
              Submit report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
