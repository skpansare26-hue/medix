import { ReactNode, useCallback, useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { ReminderBanner } from '@/components/layout/ReminderBanner';
import { BackgroundDecor } from '@/components/decorative/BackgroundDecor';
import { useMedicines, useHistory, useNotifications, useReminderEngine } from '@/hooks/useData';
import { useAuth } from '@/context/AuthContext';
import { showBrowserNotification, requestNotificationPermission } from '@/lib/utils';
import { toast } from '@/components/ui/Toast';
import { supabase } from '@/lib/supabase';
import { Medicine } from '@/types/database';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard', add: 'Add Medicine', schedule: 'Medicine Schedule',
  history: 'Medicine History', caregiver: 'Caregiver', device: 'Device Status', settings: 'Settings',
};

export function AppLayout({ active, children }: { active: string; children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, caregiver } = useAuth();
  const { medicines } = useMedicines();
  const { markTaken, ensureTodayHistory } = useHistory();
  const { addNotification } = useNotifications();

  useEffect(() => { ensureTodayHistory(medicines); }, [medicines, ensureTodayHistory]);

  useEffect(() => { requestNotificationPermission(); }, []);

  const handleDue = useCallback(async (m: Medicine) => {
    showBrowserNotification('Medicine Reminder', `Time to take ${m.name} (${m.dosage})`);
    addNotification({ type: 'reminder', title: 'Medicine Reminder', message: `Time to take ${m.name} (${m.dosage}) at ${m.time}` });
    toast('info', `Reminder: ${m.name} (${m.dosage})`);
  }, [addNotification]);

  const { activeReminder } = useReminderEngine(medicines, handleDue);

  const handleConfirm = useCallback(async (m: Medicine) => {
    const today = new Date().toISOString().slice(0, 10);
    const { data } = await supabase
      .from('medicine_history').select('id')
      .eq('user_id', user!.id).eq('medicine_id', m.id).eq('scheduled_date', today).eq('scheduled_time', m.time)
      .maybeSingle();
    if (data) {
      await markTaken(data.id);
    } else {
      await supabase.from('medicine_history').insert({
        user_id: user!.id, medicine_id: m.id, medicine_name: m.name, dosage: m.dosage,
        scheduled_date: today, scheduled_time: m.time, status: 'taken', taken_at: new Date().toISOString(),
      });
    }
    toast('success', `Marked ${m.name} as taken. Well done!`);
    addNotification({ type: 'info', title: 'Dose Confirmed', message: `You took ${m.name} (${m.dosage})` });
    window.dispatchEvent(new Event('mg-history-reload'));
  }, [user, markTaken, addNotification]);

  // Auto-notify caregiver after 15 min overdue (check pending reminders)
  useEffect(() => {
    if (!user || !caregiver || medicines.length === 0) return;
    const interval = setInterval(async () => {
      const today = new Date().toISOString().slice(0, 10);
      const now = new Date();
      for (const m of medicines) {
        if (!m.active) continue;
        const overdueMins = -minutesUntilLocal(m.time, now);
        if (overdueMins >= 15 && overdueMins <= 16) {
          const { data } = await supabase
            .from('medicine_history').select('id, status')
            .eq('user_id', user.id).eq('medicine_id', m.id).eq('scheduled_date', today).eq('scheduled_time', m.time).maybeSingle();
          if (data && data.status === 'pending') {
            await supabase.from('medicine_history').update({ status: 'missed' }).eq('id', data.id);
            addNotification({
              type: 'caregiver_alert',
              title: 'Caregiver Notified',
              message: `${caregiver.name} (${caregiver.relationship}) was alerted that you missed ${m.name}.`,
            });
            toast('error', `Missed dose: ${caregiver.name} has been notified.`);
            window.dispatchEvent(new Event('mg-history-reload'));
          }
        }
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [user, caregiver, medicines, addNotification]);

  return (
    <div className="min-h-screen flex">
      <BackgroundDecor variant="app" />
      <Sidebar active={active} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title={PAGE_TITLES[active] ?? 'MediGuardian 360'} onMenu={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto" key={active}>
          {children}
        </main>
      </div>
      <ReminderBanner reminder={activeReminder} onConfirm={handleConfirm} onDismiss={() => window.dispatchEvent(new Event('mg-dismiss-reminder'))} />
    </div>
  );
}

function minutesUntilLocal(time: string, now: Date): number {
  const [h, m] = time.split(':').map((v) => parseInt(v, 10));
  const target = new Date(now);
  target.setHours(h, m, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 60000);
}
