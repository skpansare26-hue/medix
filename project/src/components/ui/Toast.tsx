import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { createRoot } from 'react-dom/client';

type ToastType = 'success' | 'error' | 'info';
interface ToastData { id: number; type: ToastType; message: string; }

let pushToast: ((type: ToastType, message: string) => void) | null = null;

export function toast(type: ToastType, message: string) { pushToast?.(type, message); }

const config = {
  success: { icon: CheckCircle2, color: 'text-mint-600', border: 'border-mint-500/30' },
  error: { icon: AlertCircle, color: 'text-rose-600', border: 'border-rose-500/30' },
  info: { icon: Info, color: 'text-royal-700', border: 'border-royal-500/30' },
} as const;

function ToastContainer() {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  useEffect(() => {
    pushToast = (type, message) => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t, { id, type, message }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
    };
    return () => { pushToast = null; };
  }, []);
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] sm:w-auto">
      {toasts.map((t) => {
        const c = config[t.type]; const Icon = c.icon;
        return (
          <div key={t.id} className={`flex items-start gap-3 p-4 rounded-2xl bg-white/90 backdrop-blur-xl border ${c.border} shadow-card animate-fade-up`}>
            <Icon className={`w-5 h-5 ${c.color} shrink-0 mt-0.5`} />
            <p className="text-sm text-slate-700 font-medium flex-1">{t.message}</p>
            <button onClick={() => setToasts((arr) => arr.filter((x) => x.id !== t.id))} className="text-slate-400 hover:text-slate-600 transition-colors" aria-label="Dismiss"><X className="w-4 h-4" /></button>
          </div>
        );
      })}
    </div>
  );
}

let mounted = false;
export function mountToasts() {
  if (mounted) return; mounted = true;
  const el = document.createElement('div'); el.id = 'toast-root';
  document.body.appendChild(el); createRoot(el).render(<ToastContainer />);
}
