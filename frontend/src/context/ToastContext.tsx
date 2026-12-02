import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, Bell, CheckCircle2, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  addToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue>({ addToast: () => {} });

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, variant }]);
      setTimeout(() => removeToast(id), 3800);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="no-print fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-[calc(100vw-2rem)]"
      >
        {toasts.map((t) => {
          const borderColor =
            t.variant === 'error'
              ? 'var(--cx-error)'
              : t.variant === 'info'
              ? 'var(--cx-accent-secondary)'
              : 'var(--cx-success)';
          return (
            <div
              key={t.id}
              className="cx-card flex items-center gap-3 px-4 py-3 text-sm min-w-[260px]"
              style={{ borderLeft: `4px solid ${borderColor}` }}
            >
              {t.variant === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 text-[#F87171]" />
              ) : t.variant === 'info' ? (
                <Bell className="w-4 h-4 shrink-0 text-[#38BDF8]" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#34D399]" />
              )}
              <span className="flex-1">{t.message}</span>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="opacity-60 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
