import {
  LayoutDashboard, Pill, CalendarClock, History, HeartHandshake,
  Cpu, Settings, LogOut, X, HeartPulse,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Link, useRouter } from '@/router';
import { useAuth } from '@/context/AuthContext';
import { LucideIcon } from 'lucide-react';

export interface NavItem { key: string; label: string; icon: LucideIcon; path: string; }

export const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { key: 'add', label: 'Add Medicine', icon: Pill, path: '/add' },
  { key: 'schedule', label: 'Medicine Schedule', icon: CalendarClock, path: '/schedule' },
  { key: 'history', label: 'Medicine History', icon: History, path: '/history' },
  { key: 'caregiver', label: 'Caregiver', icon: HeartHandshake, path: '/caregiver' },
  { key: 'device', label: 'Device Status', icon: Cpu, path: '/device' },
  { key: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
];

export function Sidebar({ active, open, onClose }: { active: string; open: boolean; onClose: () => void }) {
  const { signOut, profile } = useAuth();
  const { navigate } = useRouter();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <>
      {open && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 lg:hidden animate-fade-in" onClick={onClose} />}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-72 z-40 lg:z-20 flex flex-col bg-white/80 backdrop-blur-xl border-r border-royal-100 transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between p-5 border-b border-royal-100">
          <Logo size="md" />
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.key;
            return (
              <Link key={item.key} to={item.path} onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${isActive ? 'bg-royal-gradient text-white shadow-glow' : 'text-slate-600 hover:bg-royal-50 hover:text-royal-700'}`}>
                <item.icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
                {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse-soft" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-royal-100 space-y-3">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-royal-50/60">
            <div className="w-9 h-9 rounded-full bg-royal-gradient flex items-center justify-center text-white font-bold text-sm shrink-0">
              {profile?.full_name?.charAt(0).toUpperCase() ?? <HeartPulse className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-700 truncate">{profile?.full_name ?? 'User'}</p>
              <p className="text-xs text-slate-400 truncate">Patient</p>
            </div>
          </div>
          <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-rose-600 hover:bg-rose-50 transition-all duration-200">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
