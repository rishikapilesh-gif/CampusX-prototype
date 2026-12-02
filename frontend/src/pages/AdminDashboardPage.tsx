import React, { useCallback, useEffect, useState } from 'react';
import { Ban, CheckCircle2, Flag, Shield, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { OpportunityItem } from '../types';
import { ConfirmDialog, EmptyState, SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';

interface AdminOverview {
  stats: {
    totalStudents: number;
    totalOrganizers: number;
    totalOpportunities: number;
    pendingApprovals: number;
    approvedOpportunities: number;
    openReports: number;
  };
  opportunities: OpportunityItem[];
  organizers: {
    id: string;
    userId: string;
    email: string;
    isSuspended: boolean;
    organizationName: string;
    contactName: string;
    departmentOrClub: string;
    verified: boolean;
  }[];
  reports: {
    id: string;
    targetType: string;
    targetId: string;
    targetTitle: string;
    reporterName: string;
    reason: string;
    details: string;
    status: string;
  }[];
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    isSuspended: boolean;
    isDemo: boolean;
  }[];
}

export const AdminDashboardPage: React.FC = () => {
  const { addToast } = useToast();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'opportunities' | 'organizers' | 'reports' | 'users'>('opportunities');
  const [removeOppTarget, setRemoveOppTarget] = useState<OpportunityItem | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<AdminOverview>('/admin/overview');
      setData(res);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load admin console.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const moderateOpportunity = async (id: string, approvalStatus: 'approved' | 'rejected') => {
    try {
      await apiRequest(`/admin/opportunities/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({
          approvalStatus,
          rejectionReason: approvalStatus === 'rejected' ? 'Did not meet moderation criteria' : '',
        }),
      });
      addToast(`Opportunity ${approvalStatus}`);
      loadOverview();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Moderation failed.', 'error');
    }
  };

  const removeOpportunity = async () => {
    if (!removeOppTarget) return;
    try {
      await apiRequest(`/admin/opportunities/${removeOppTarget.id}`, { method: 'DELETE' });
      addToast('Opportunity removed', 'info');
      setRemoveOppTarget(null);
      loadOverview();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to remove opportunity.', 'error');
    }
  };

  const toggleVerifyOrganizer = async (userId: string, verified: boolean) => {
    try {
      await apiRequest(`/admin/organizers/${userId}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ verified }),
      });
      addToast(verified ? 'Organizer verified' : 'Organizer verification removed', 'info');
      loadOverview();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Verification update failed.', 'error');
    }
  };

  const updateReport = async (id: string, status: 'resolved' | 'dismissed') => {
    try {
      await apiRequest(`/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      addToast(`Report ${status}`);
      loadOverview();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to update report.', 'error');
    }
  };

  const toggleSuspendUser = async (userId: string, isSuspended: boolean) => {
    try {
      await apiRequest(`/admin/users/${userId}/suspend`, {
        method: 'PATCH',
        body: JSON.stringify({ isSuspended }),
      });
      addToast(isSuspended ? 'Account suspended' : 'Account reactivated', 'info');
      loadOverview();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to update user status.', 'error');
    }
  };

  if (loading || !data) {
    return <SkeletonBlock className="h-96" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            <Shield className="w-3.5 h-3.5" /> Protected Administrator Area
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Platform Moderation & Verification
          </h1>
        </div>

        <div
          role="tablist"
          className="inline-flex flex-wrap p-1 rounded-xl border self-start"
          style={{
            borderColor: 'var(--cx-border)',
            backgroundColor: 'var(--cx-card-secondary)',
          }}
        >
          {[
            ['opportunities', `Listings (${data.stats.pendingApprovals} pending)`],
            ['organizers', `Organizers (${data.organizers.length})`],
            ['reports', `Reports (${data.stats.openReports})`],
            ['users', `Accounts (${data.users.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key as typeof tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                tab === key ? 'bg-[var(--cx-card)] shadow' : 'text-[var(--cx-muted)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Counts */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Pending Approvals', data.stats.pendingApprovals],
          ['Approved Listings', data.stats.approvedOpportunities],
          ['Registered Students', data.stats.totalStudents],
          ['Open Reports', data.stats.openReports],
        ].map(([label, val]) => (
          <div key={String(label)} className="cx-card p-5">
            <div className="text-2xl font-extrabold">{val}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--cx-muted)' }}>
              {label}
            </div>
          </div>
        ))}
      </section>

      {tab === 'opportunities' && (
        <div className="cx-card p-6 space-y-4">
          <h2 className="text-lg font-bold">Opportunity Moderation Queue & Listings</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b text-xs uppercase" style={{ borderColor: 'var(--cx-border)', color: 'var(--cx-muted)' }}>
                  <th className="py-2 pr-4">Opportunity</th>
                  <th className="py-2 pr-4">Organizer</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.opportunities.map((o) => (
                  <tr key={o.id} className="border-b" style={{ borderColor: 'var(--cx-border)' }}>
                    <td className="py-3 pr-4">
                      <div className="font-semibold">{o.title}</div>
                      <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                        {o.category} · {o.mode}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs">{o.organizerName}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                          o.approvalStatus === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : o.approvalStatus === 'rejected'
                            ? 'bg-red-500/15 text-red-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {o.approvalStatus}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1.5">
                        {o.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => moderateOpportunity(o.id, 'approved')}
                            className="cx-btn-primary px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                        )}
                        {o.approvalStatus !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => moderateOpportunity(o.id, 'rejected')}
                            className="px-3 py-1 rounded-lg border text-xs font-semibold inline-flex items-center gap-1"
                            style={{ borderColor: 'var(--cx-border)' }}
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setRemoveOppTarget(o)}
                          aria-label={`Remove ${o.title}`}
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
        </div>
      )}

      {tab === 'organizers' && (
        <div className="cx-card p-6 space-y-4">
          <h2 className="text-lg font-bold">Organizer Verification</h2>
          <div className="space-y-3">
            {data.organizers.map((org) => (
              <div key={org.id} className="cx-card-flat p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    {org.organizationName}
                    {org.verified && <ShieldCheck className="w-4 h-4 text-[#38BDF8]" />}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                    Contact: {org.contactName} ({org.email}) · {org.departmentOrClub}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleVerifyOrganizer(org.userId, !org.verified)}
                  className={
                    org.verified
                      ? 'px-3 py-1.5 rounded-xl border text-xs font-semibold'
                      : 'cx-btn-primary px-3 py-1.5 rounded-xl text-xs font-semibold'
                  }
                  style={org.verified ? { borderColor: 'var(--cx-border)' } : undefined}
                >
                  {org.verified ? 'Revoke Verification' : 'Verify Organizer'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="cx-card p-6 space-y-4">
          <h2 className="text-lg font-bold">Reported Content</h2>
          {data.reports.length === 0 ? (
            <EmptyState
              icon={Flag}
              title="No reports filed"
              description="Submitted reports from students or organizers will appear here."
            />
          ) : (
            <div className="space-y-3">
              {data.reports.map((r) => (
                <div key={r.id} className="cx-card-flat p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold">
                      [{r.targetType}] {r.targetTitle}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                      Reason: {r.reason} · Reported by {r.reporterName}
                    </div>
                    {r.details && <p className="text-xs mt-1">{r.details}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300">
                      {r.status}
                    </span>
                    {r.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateReport(r.id, 'resolved')}
                          className="cx-btn-primary px-3 py-1 rounded-lg text-xs font-semibold"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => updateReport(r.id, 'dismissed')}
                          className="px-3 py-1 rounded-lg border text-xs"
                          style={{ borderColor: 'var(--cx-border)' }}
                        >
                          Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="cx-card p-6 space-y-4">
          <h2 className="text-lg font-bold">Account Moderation</h2>
          <div className="space-y-2.5">
            {data.users.map((u) => (
              <div key={u.id} className="cx-card-flat p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">
                    {u.name}{' '}
                    <span className="text-xs font-normal capitalize" style={{ color: 'var(--cx-muted)' }}>
                      ({u.role})
                    </span>
                  </div>
                  <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                    {u.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSuspendUser(u.id, !u.isSuspended)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 ${
                    u.isSuspended
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'border border-red-400/30 text-red-400'
                  }`}
                >
                  <Ban className="w-3.5 h-3.5" />
                  {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removeOppTarget)}
        title="Remove listing?"
        message={`Permanently remove "${removeOppTarget?.title || ''}" from the platform?`}
        confirmLabel="Remove listing"
        onConfirm={removeOpportunity}
        onCancel={() => setRemoveOppTarget(null)}
      />
    </div>
  );
};
