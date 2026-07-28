import { useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { RouterProvider, useRouter } from '@/router';
import { mountToasts } from '@/components/ui/Toast';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { AddMedicinePage } from '@/pages/AddMedicinePage';
import { SchedulePage } from '@/pages/SchedulePage';
import { HistoryPage } from '@/pages/HistoryPage';
import { CaregiverPage } from '@/pages/CaregiverPage';
import { DevicePage } from '@/pages/DevicePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AppLayout } from '@/components/layout/AppLayout';
import { Logo } from '@/components/brand/Logo';
import { BackgroundDecor } from '@/components/decorative/BackgroundDecor';
import { Loader2 } from 'lucide-react';

const PUBLIC_ROUTES = ['/login', '/register', '/forgot', '/reset'];

function getRouteKey(path: string): string {
  if (path === '/' || path === '') return 'dashboard';
  if (path === '/add') return 'add';
  if (path === '/schedule') return 'schedule';
  if (path === '/history') return 'history';
  if (path === '/caregiver') return 'caregiver';
  if (path === '/device') return 'device';
  if (path === '/settings') return 'settings';
  return 'dashboard';
}

function RoutedApp() {
  const { session, loading } = useAuth();
  const { path, navigate } = useRouter();

  useEffect(() => {
    if (loading) return;
    const isPublic = PUBLIC_ROUTES.includes(path);
    if (!session && !isPublic) navigate('/login');
    if (session && isPublic) navigate('/');
  }, [session, loading, path, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <BackgroundDecor variant="auth" />
        <Logo size="lg" />
        <div className="flex items-center gap-2 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" /> <span className="text-sm">Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    if (path === '/register') return <RegisterPage />;
    if (path === '/forgot') return <ForgotPasswordPage />;
    return <LoginPage />;
  }

  const key = getRouteKey(path);
  const page = (() => {
    switch (key) {
      case 'add': return <AddMedicinePage />;
      case 'schedule': return <SchedulePage />;
      case 'history': return <HistoryPage />;
      case 'caregiver': return <CaregiverPage />;
      case 'device': return <DevicePage />;
      case 'settings': return <SettingsPage />;
      default: return <DashboardPage />;
    }
  })();

  return <AppLayout active={key}>{page}</AppLayout>;
}

export default function App() {
  useEffect(() => { mountToasts(); }, []);
  return (
    <RouterProvider>
      <AuthProvider>
        <RoutedApp />
      </AuthProvider>
    </RouterProvider>
  );
}
