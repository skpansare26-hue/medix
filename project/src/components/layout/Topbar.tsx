import { useState, useRef, useEffect } from 'react';
import { Menu, Bell, Wifi, BatteryFull } from 'lucide-react';
import { useNotifications } from '@/hooks/useData';
import { useRouter } from '@/router';
import { relativeTime } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Card';

export function Topbar({ title, onMenu }: { title: string; onMenu: () => void }) {
  const { notifications, markRead } = useNotifications();
  const { navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handler = (e: globalThis.MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const notifColor = (type: string) => type === 'missed' || type === 'caregiver_alert' ? 'danger' : type === 'reminder' ? 'info' : 'neutral';

  return (
    <header className="sticky top-0 z-20 bg-white/70 backdrop-blur-xl border-b border-royal-100">
      <div className="flex items-center gap-3 px-4 sm:px-6 py-3.5">
        <button onClick={onMenu} className="lg:hidden text-slate-600 hover:text-royal-600 p-1"><Menu className="w-6 h-6" /></button>
        <h1 className="text-lg sm:text-xl font-bold text-slate-800 flex-1">{title}</h1>

        <div className="hidden sm:flex items-center gap-2">
          <StatusBadge variant="success" dot pulse><Wifi className="w-3 h-3" /> Online</StatusBadge>
          <StatusBadge variant="info" dot><BatteryFull className="w-3 h-3" /> 87%</StatusBadge>
        </div>

        <div className="relative" ref={ref}>
          <button onClick={() => setOpen((o) => !o)} className="relative w-10 h-10 rounded-xl bg-white border border-royal-100 flex items-center justify-center text-slate-600 hover:text-royal-600 hover:border-royal-200 transition-all">
            <Bell className="w-5 h-5" />
            {unread > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse-soft">{unread}</span>}
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-cardHover border border-royal-100 overflow-hidden animate-fade-up z-50">
              <div className="px-4 py-3 border-b border-royal-50 flex items-center justify-between">
                <span className="font-bold text-slate-800">Notifications</span>
                {unread > 0 && <span className="text-xs font-semibold text-royal-600">{unread} new</span>}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-center text-sm text-slate-400 py-8">No notifications yet</p>
                ) : notifications.slice(0, 8).map((n) => (
                  <button key={n.id} onClick={() => { markRead(n.id); }} className={`w-full text-left px-4 py-3 border-b border-royal-50/60 hover:bg-royal-50/50 transition-colors ${!n.read ? 'bg-royal-50/30' : ''}`}>
                    <div className="flex items-start gap-2">
                      <StatusBadge variant={notifColor(n.type)}>{n.type.replace('_', ' ')}</StatusBadge>
                      <span className="text-xs text-slate-400 ml-auto">{relativeTime(n.created_at)}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-700 mt-1">{n.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                  </button>
                ))}
              </div>
              <button onClick={() => { setOpen(false); navigate('/history'); }} className="w-full text-center text-sm font-semibold text-royal-600 hover:bg-royal-50 py-2.5 transition-colors">View all activity</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
