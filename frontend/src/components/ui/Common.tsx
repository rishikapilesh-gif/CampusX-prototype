import React from 'react';
import { LucideIcon } from 'lucide-react';

export const Avatar: React.FC<{ name: string; hue?: number; size?: number }> = ({
  name,
  hue = 262,
  size = 40,
}) => {
  const initials = (name || '?')
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className="inline-grid place-items-center rounded-full font-bold text-white shrink-0 select-none"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 55) % 360} 70% 42%))`,
      }}
    >
      {initials}
    </span>
  );
};

export const MatchRing: React.FC<{ score: number; size?: 'sm' | 'lg' }> = ({
  score,
  size = 'sm',
}) => {
  const dim = size === 'lg' ? 84 : 46;
  const inset = size === 'lg' ? 7 : 4;
  return (
    <div
      role="img"
      aria-label={`${score}% match`}
      className="relative inline-grid place-items-center rounded-full shrink-0"
      style={{
        width: dim,
        height: dim,
        background: `conic-gradient(var(--cx-accent) ${score}%, var(--cx-card-secondary) 0)`,
      }}
    >
      <span
        className="absolute rounded-full"
        style={{ inset, backgroundColor: 'var(--cx-card)' }}
      />
      <span
        className="relative font-bold"
        style={{ fontSize: size === 'lg' ? '1.15rem' : '0.7rem' }}
      >
        {score}%
      </span>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-10 px-4">
    <Icon className="w-10 h-10 mb-3 opacity-50" style={{ color: 'var(--cx-muted)' }} />
    <h3 className="text-base font-semibold mb-1">{title}</h3>
    <p className="text-sm max-w-md mb-4" style={{ color: 'var(--cx-muted)' }}>
      {description}
    </p>
    {action}
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-24 w-full' }) => (
  <div
    className={`animate-pulse rounded-xl ${className}`}
    style={{ backgroundColor: 'var(--cx-card-secondary)' }}
  />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6">
    <SkeletonBlock className="h-32 w-full" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <SkeletonBlock className="h-24" />
      <SkeletonBlock className="h-24" />
      <SkeletonBlock className="h-24" />
      <SkeletonBlock className="h-24" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <SkeletonBlock className="h-80 lg:col-span-2" />
      <SkeletonBlock className="h-80" />
    </div>
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}> = ({ open, title, onClose, wide = false, children }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`cx-card w-full max-h-[90vh] overflow-y-auto p-6 ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        }`}
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg border border-transparent hover:border-[var(--cx-border)]"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) => (
  <Modal open={open} title={title} onClose={onCancel}>
    <p className="text-sm mb-6" style={{ color: 'var(--cx-muted)' }}>
      {message}
    </p>
    <div className="flex justify-end gap-3">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 rounded-xl text-sm font-medium border"
        style={{ borderColor: 'var(--cx-border)', backgroundColor: 'var(--cx-card-secondary)' }}
      >
        Cancel
      </button>
      <button
        type="button"
        disabled={loading}
        onClick={onConfirm}
        className={`px-4 py-2 rounded-xl text-sm font-semibold text-white ${
          danger ? 'bg-red-500 hover:bg-red-600' : 'cx-btn-primary'
        }`}
      >
        {loading ? 'Processing...' : confirmLabel}
      </button>
    </div>
  </Modal>
);
