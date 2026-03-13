import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const dismiss = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-accent-emerald shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-accent-red shrink-0" />,
    info: <Info className="w-4 h-4 text-accent-blue-bright shrink-0" />,
  };

  const borders = {
    success: 'border-accent-emerald/30',
    error: 'border-accent-red/30',
    info: 'border-border-default',
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 bg-bg-elevated border ${borders[t.type]} rounded-lg shadow-card text-sm text-text-primary animate-slide-up min-w-[280px] max-w-[380px]`}
          >
            {icons[t.type]}
            <span className="flex-1 text-text-secondary">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="text-text-muted hover:text-text-secondary transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
