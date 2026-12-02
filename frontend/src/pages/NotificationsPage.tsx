import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { NotificationItem } from '../types';
import { EmptyState, SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const NotificationsPage: React.FC = () => {
  const { addToast } = useToast();
  const { refreshUnreadCount } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filterType, setFilterType] = useState('all');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ notifications: NotificationItem[]; unreadCount: number }>(
        '/notifications'
      );
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
      await refreshUnreadCount();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load notifications.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast, refreshUnreadCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markRead = async (id: string, read = true) => {
    try {
      await apiRequest(`/notifications/${id}/read`, {
        method: 'PATCH',
        body: JSON.stringify({ read }),
      });
      loadNotifications();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to update notification.', 'error');
    }
  };

  const markAllRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'POST' });
      addToast('All notifications marked as read');
      loadNotifications();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to mark all as read.', 'error');
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await apiRequest(`/notifications/${id}`, { method: 'DELETE' });
      loadNotifications();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to delete notification.', 'error');
    }
  };

  const openNotification = async (n: NotificationItem) => {
    if (!n.read) await markRead(n._id, true);
    if (n.link) navigate(n.link);
  };

  const filtered = notifications.filter((n) => {
    if (filterType !== 'all' && n.type !== filterType) return false;
    if (unreadOnly && n.read) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Notifications</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'You are all caught up'}
          </p>
        </div>

        <button
          type="button"
          disabled={unreadCount === 0}
          onClick={markAllRead}
          className="px-4 py-2 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 self-start disabled:opacity-50"
          style={{
            borderColor: 'var(--cx-border)',
            backgroundColor: 'var(--cx-card-secondary)',
          }}
        >
          <CheckCheck className="w-4 h-4" /> Mark all as read
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          ['all', 'All'],
          ['opportunity', 'Matches'],
          ['registration', 'Registrations'],
          ['deadline', 'Deadlines'],
          ['reminder', 'Reminders'],
          ['connection', 'Connections'],
          ['project', 'Projects'],
        ].map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilterType(val)}
            className={`px-3 py-1 rounded-full text-xs font-medium border ${
              filterType === val
                ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
            }`}
          >
            {label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setUnreadOnly((v) => !v)}
          className={`ml-auto px-3 py-1 rounded-full text-xs font-medium border ${
            unreadOnly
              ? 'bg-sky-500/20 border-sky-400 text-[var(--cx-text)]'
              : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
          }`}
        >
          Unread only
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          <SkeletonBlock className="h-20" />
          <SkeletonBlock className="h-20" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="cx-card p-6">
          <EmptyState
            icon={Bell}
            title="No notifications to show"
            description="Notifications for new matches, registrations, deadlines, and connections appear here."
          />
        </div>
      ) : (
        <div className="cx-card divide-y" style={{ borderColor: 'var(--cx-border)' }}>
          {filtered.map((n) => (
            <div
              key={n._id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderColor: 'var(--cx-border)' }}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                    n.read ? 'bg-slate-600/40' : 'bg-violet-500'
                  }`}
                />
                <div className="min-w-0">
                  <div className={`text-sm ${n.read ? 'font-medium' : 'font-bold'}`}>
                    {n.title}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--cx-muted)' }}>
                    {n.message}
                  </p>
                  <div className="text-[11px] mt-1 capitalize" style={{ color: 'var(--cx-muted)' }}>
                    {n.type} ·{' '}
                    {new Date(n.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <button
                    type="button"
                    onClick={() => openNotification(n)}
                    className="cx-btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Open
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => markRead(n._id, !n.read)}
                  aria-label={n.read ? 'Mark unread' : 'Mark read'}
                  className="p-2 rounded-lg border"
                  style={{ borderColor: 'var(--cx-border)' }}
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteNotification(n._id)}
                  aria-label="Delete notification"
                  className="p-2 rounded-lg border border-red-400/30 text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
