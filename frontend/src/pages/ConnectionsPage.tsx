import React, { useCallback, useEffect, useState } from 'react';
import { Check, Clock, Search, UserCheck, UserPlus, Users, X } from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { PublicStudent } from '../types';
import { DEPARTMENTS, INTEREST_CATEGORIES, SKILLS_LIST } from '../constants/domain';
import { Avatar, ConfirmDialog, EmptyState, Modal, SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';

interface ConnectionEntry {
  connectionId: string;
  status: string;
  student: PublicStudent;
}

export const ConnectionsPage: React.FC = () => {
  const { addToast } = useToast();

  const [tab, setTab] = useState<'discover' | 'requests' | 'connected'>('discover');
  const [directory, setDirectory] = useState<PublicStudent[]>([]);
  const [connected, setConnected] = useState<ConnectionEntry[]>([]);
  const [incoming, setIncoming] = useState<ConnectionEntry[]>([]);
  const [outgoing, setOutgoing] = useState<ConnectionEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [department, setDepartment] = useState('');
  const [interest, setInterest] = useState('');
  const [skill, setSkill] = useState('');

  const [selectedStudent, setSelectedStudent] = useState<PublicStudent | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ connectionId: string; name: string } | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ q, department, interest, skill });
      const [dirRes, connRes] = await Promise.all([
        apiRequest<{ students: PublicStudent[] }>(`/students/directory?${params.toString()}`),
        apiRequest<{
          connected: ConnectionEntry[];
          incoming: ConnectionEntry[];
          outgoing: ConnectionEntry[];
        }>('/connections'),
      ]);
      setDirectory(dirRes.students);
      setConnected(connRes.connected);
      setIncoming(connRes.incoming);
      setOutgoing(connRes.outgoing);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load connections.', 'error');
    } finally {
      setLoading(false);
    }
  }, [q, department, interest, skill, addToast]);

  useEffect(() => {
    const timer = setTimeout(fetchAll, 180);
    return () => clearTimeout(timer);
  }, [fetchAll]);

  const sendRequest = async (recipientId: string) => {
    try {
      await apiRequest('/connections/request', {
        method: 'POST',
        body: JSON.stringify({ recipientId }),
      });
      addToast('Connection request sent');
      fetchAll();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Could not send request.', 'error');
    }
  };

  const acceptRequest = async (connectionId: string) => {
    try {
      await apiRequest(`/connections/${connectionId}/accept`, { method: 'PATCH' });
      addToast('Connection accepted!');
      fetchAll();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to accept request.', 'error');
    }
  };

  const rejectRequest = async (connectionId: string) => {
    try {
      await apiRequest(`/connections/${connectionId}/reject`, { method: 'PATCH' });
      addToast('Request declined', 'info');
      fetchAll();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to reject request.', 'error');
    }
  };

  const removeConnection = async (connectionId: string) => {
    try {
      await apiRequest(`/connections/${connectionId}`, { method: 'DELETE' });
      addToast('Connection removed', 'info');
      setRemoveTarget(null);
      fetchAll();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to remove connection.', 'error');
    }
  };

  const openProfile = async (userId: string) => {
    try {
      const res = await apiRequest<{ student: PublicStudent }>(`/students/directory/${userId}`);
      setSelectedStudent(res.student);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Could not load profile.', 'error');
    }
  };

  const discoverList = directory.filter(
    (s) => s.connectionStatus !== 'connected' && s.connectionStatus !== 'pending_received'
  );

  const renderStudentCard = (
    st: PublicStudent,
    connId?: string | null,
    statusOverride?: string
  ) => {
    const status = statusOverride || st.connectionStatus || 'none';
    const idForAction = connId || st.connectionId;
    return (
      <div key={st.userId} className="cx-card p-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => openProfile(st.userId)}
            className="flex items-center gap-3 text-left min-w-0"
          >
            <Avatar name={st.fullName} hue={st.avatarHue} size={44} />
            <div className="min-w-0">
              <div className="font-bold text-sm truncate hover:underline">{st.fullName}</div>
              <div className="text-xs truncate" style={{ color: 'var(--cx-muted)' }}>
                {st.department} · {st.academicYear}
              </div>
            </div>
          </button>
          {st.sharedInterests.length > 0 && (
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 shrink-0">
              {st.sharedInterests.length} shared
            </span>
          )}
        </div>

        {st.bio && (
          <p className="text-xs line-clamp-2" style={{ color: 'var(--cx-muted)' }}>
            {st.bio}
          </p>
        )}

        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--cx-muted)' }}>
            Interests
          </div>
          <div className="flex flex-wrap gap-1.5">
            {st.interests.slice(0, 4).map((int) => {
              const isShared = st.sharedInterests.includes(int);
              return (
                <span
                  key={int}
                  className={`text-xs px-2.5 py-0.5 rounded-full ${
                    isShared
                      ? 'bg-violet-500/20 border border-violet-500/40 font-medium'
                      : 'bg-[var(--cx-card-secondary)] text-[var(--cx-muted)]'
                  }`}
                >
                  {isShared ? `★ ${int}` : int}
                </span>
              );
            })}
          </div>
        </div>

        {st.skills.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--cx-muted)' }}>
              Skills
            </div>
            <div className="flex flex-wrap gap-1.5">
              {st.skills.slice(0, 4).map((sk) => (
                <span
                  key={sk}
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--cx-card-secondary)', color: 'var(--cx-muted)' }}
                >
                  {sk}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--cx-border)' }}>
          <button
            type="button"
            onClick={() => openProfile(st.userId)}
            className="text-xs font-semibold cx-grad-text"
          >
            View profile
          </button>

          <div className="flex items-center gap-2">
            {status === 'connected' && idForAction && (
              <>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 inline-flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" /> Connected
                </span>
                <button
                  type="button"
                  onClick={() => setRemoveTarget({ connectionId: idForAction, name: st.fullName })}
                  className="px-2.5 py-1 rounded-lg border text-xs text-red-400 border-red-400/30"
                >
                  Remove
                </button>
              </>
            )}

            {status === 'pending_received' && idForAction && (
              <>
                <button
                  type="button"
                  onClick={() => acceptRequest(idForAction)}
                  className="cx-btn-primary px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> Accept
                </button>
                <button
                  type="button"
                  onClick={() => rejectRequest(idForAction)}
                  className="px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1"
                  style={{ borderColor: 'var(--cx-border)' }}
                >
                  <X className="w-3.5 h-3.5" /> Decline
                </button>
              </>
            )}

            {status === 'pending_sent' && idForAction && (
              <>
                <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Requested
                </span>
                <button
                  type="button"
                  onClick={() => removeConnection(idForAction)}
                  className="px-2.5 py-1 rounded-lg border text-xs"
                  style={{ borderColor: 'var(--cx-border)' }}
                >
                  Cancel
                </button>
              </>
            )}

            {(status === 'none' || status === 'rejected') && (
              <button
                type="button"
                onClick={() => sendRequest(st.userId)}
                className="cx-btn-primary px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" /> Connect
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Interest-Based Student Connections
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
            Connect with registered students by shared interests and skills. Private emails remain
            hidden.
          </p>
        </div>

        <div
          role="tablist"
          className="inline-flex p-1 rounded-xl border self-start"
          style={{
            borderColor: 'var(--cx-border)',
            backgroundColor: 'var(--cx-card-secondary)',
          }}
        >
          {[
            { key: 'discover', label: 'Discover', count: discoverList.length },
            { key: 'requests', label: 'Requests', count: incoming.length + outgoing.length },
            { key: 'connected', label: 'Connected', count: connected.length },
          ].map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key as typeof tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                tab === t.key ? 'bg-[var(--cx-card)] shadow' : 'text-[var(--cx-muted)]'
              }`}
            >
              {t.label}
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-violet-500/20 text-violet-300">
                {t.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'discover' && (
        <div className="cx-card p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--cx-muted)' }}
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, skill, interest..."
              className="cx-input pl-10"
            />
          </div>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            aria-label="Filter by department"
            className="cx-input"
          >
            <option value="">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            aria-label="Filter by interest"
            className="cx-input"
          >
            <option value="">All interests</option>
            {INTEREST_CATEGORIES.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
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
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonBlock className="h-60" />
          <SkeletonBlock className="h-60" />
          <SkeletonBlock className="h-60" />
        </div>
      ) : tab === 'discover' ? (
        discoverList.length === 0 ? (
          <div className="cx-card p-6">
            <EmptyState
              icon={Users}
              title="No students match these filters"
              description="Try clearing a filter or searching by another interest."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {discoverList.map((st) => renderStudentCard(st))}
          </div>
        )
      ) : tab === 'requests' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold">Incoming Requests ({incoming.length})</h2>
            {incoming.length === 0 ? (
              <div className="cx-card p-6">
                <EmptyState
                  icon={Users}
                  title="No incoming requests"
                  description="When students send you a connection request, it will appear here."
                />
              </div>
            ) : (
              incoming.map((c) => renderStudentCard(c.student, c.connectionId, 'pending_received'))
            )}
          </div>
          <div className="space-y-3">
            <h2 className="text-base font-bold">Sent Requests ({outgoing.length})</h2>
            {outgoing.length === 0 ? (
              <div className="cx-card p-6">
                <EmptyState
                  icon={Clock}
                  title="No outgoing requests"
                  description="Requests you send from Discover appear here until accepted."
                />
              </div>
            ) : (
              outgoing.map((c) => renderStudentCard(c.student, c.connectionId, 'pending_sent'))
            )}
          </div>
        </div>
      ) : connected.length === 0 ? (
        <div className="cx-card p-6">
          <EmptyState
            icon={Users}
            title="No connections yet"
            description="Send connection requests to peers who share your interests."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {connected.map((c) => renderStudentCard(c.student, c.connectionId, 'connected'))}
        </div>
      )}

      {/* Student Profile Modal (strictly public fields) */}
      <Modal
        open={Boolean(selectedStudent)}
        title={selectedStudent?.fullName || 'Student Profile'}
        onClose={() => setSelectedStudent(null)}
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={selectedStudent.fullName} hue={selectedStudent.avatarHue} size={56} />
              <div>
                <div className="font-bold text-base">{selectedStudent.fullName}</div>
                <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                  {selectedStudent.department} · {selectedStudent.academicYear}
                </div>
                <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                  {selectedStudent.college}
                </div>
              </div>
            </div>

            {selectedStudent.bio && (
              <p className="text-sm" style={{ color: 'var(--cx-muted)' }}>
                {selectedStudent.bio}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="cx-card-flat p-3">
                <div style={{ color: 'var(--cx-muted)' }}>Career Goal</div>
                <div className="font-semibold mt-0.5">{selectedStudent.careerGoal || 'Exploring'}</div>
              </div>
              <div className="cx-card-flat p-3">
                <div style={{ color: 'var(--cx-muted)' }}>Verified Participations</div>
                <div className="font-semibold mt-0.5">{selectedStudent.verifiedParticipations ?? 0}</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase mb-1.5" style={{ color: 'var(--cx-muted)' }}>
                Shared & Listed Interests
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedStudent.interests.map((i) => (
                  <span
                    key={i}
                    className={`text-xs px-2.5 py-1 rounded-full ${
                      selectedStudent.sharedInterests.includes(i)
                        ? 'bg-violet-500/20 border border-violet-500/40'
                        : 'bg-[var(--cx-card-secondary)]'
                    }`}
                  >
                    {i}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase mb-1.5" style={{ color: 'var(--cx-muted)' }}>
                Skills
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedStudent.skills.map((s) => (
                  <span
                    key={s}
                    className="text-xs px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove connection?"
        message={`Remove ${removeTarget?.name || ''} from your connections?`}
        confirmLabel="Remove"
        onConfirm={() => removeTarget && removeConnection(removeTarget.connectionId)}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
};
