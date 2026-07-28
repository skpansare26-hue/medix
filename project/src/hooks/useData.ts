import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { Medicine, MedicineHistory, DeviceStatus, AppNotification } from '@/types/database';
import { todayISO, minutesUntil } from '@/lib/utils';

export function useMedicines() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('medicines').select('*').eq('user_id', user.id).order('time', { ascending: true });
    setMedicines((data as Medicine[]) ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addMedicine = async (m: Omit<Medicine, 'id' | 'user_id' | 'created_at' | 'active'>) => {
    if (!user) return { error: 'Not authenticated' };
    const { data, error } = await supabase
      .from('medicines').insert({ ...m, user_id: user.id, active: true }).select().single();
    if (!error) setMedicines((prev) => [...prev, data as Medicine].sort((a, b) => a.time.localeCompare(b.time)));
    return { error: error?.message ?? null };
  };

  const deleteMedicine = async (id: string) => {
    const { error } = await supabase.from('medicines').delete().eq('id', id);
    if (!error) setMedicines((prev) => prev.filter((m) => m.id !== id));
    return { error: error?.message ?? null };
  };

  return { medicines, loading, addMedicine, deleteMedicine, reload: load };
}

export function useHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState<MedicineHistory[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('medicine_history').select('*').eq('user_id', user.id)
      .order('scheduled_date', { ascending: false }).order('scheduled_time', { ascending: false });
    setHistory((data as MedicineHistory[]) ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const ensureTodayHistory = useCallback(async (medicines: Medicine[]) => {
    if (!user || medicines.length === 0) return;
    const today = todayISO();
    const { data: existing } = await supabase
      .from('medicine_history').select('medicine_id, scheduled_time')
      .eq('user_id', user.id).eq('scheduled_date', today);
    const existingKeys = new Set((existing as Pick<MedicineHistory, 'medicine_id' | 'scheduled_time'>[] | null)?.map((h) => `${h.medicine_id}-${h.scheduled_time}`) ?? []);
    const toInsert = medicines
      .filter((m) => m.active && (!m.end_date || m.end_date >= today) && m.start_date <= today)
      .filter((m) => !existingKeys.has(`${m.id}-${m.time}`))
      .map((m) => ({
        user_id: user.id, medicine_id: m.id, medicine_name: m.name, dosage: m.dosage,
        scheduled_date: today, scheduled_time: m.time, status: 'pending' as const,
      }));
    if (toInsert.length > 0) {
      await supabase.from('medicine_history').insert(toInsert);
      load();
    }
  }, [user, load]);

  const markTaken = async (id: string) => {
    const { error } = await supabase
      .from('medicine_history').update({ status: 'taken', taken_at: new Date().toISOString() }).eq('id', id);
    if (!error) setHistory((prev) => prev.map((h) => h.id === id ? { ...h, status: 'taken', taken_at: new Date().toISOString() } : h));
    return { error: error?.message ?? null };
  };

  return { history, loading, markTaken, reload: load, ensureTodayHistory };
}

export function useDeviceStatus() {
  const { user } = useAuth();
  const [device, setDevice] = useState<DeviceStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('device_status').select('*').eq('user_id', user.id).maybeSingle();
    setDevice((data as DeviceStatus | null) ?? null);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from('device_status').select('*').eq('user_id', user.id).maybeSingle();
      if (!data) {
        await supabase.from('device_status').insert({
          user_id: user.id, online: true, battery_pct: 87, wifi_connected: true,
          last_sync: new Date().toISOString(),
        });
        load();
      } else {
        setDevice(data as DeviceStatus);
        setLoading(false);
      }
    })();
  }, [user, load]);

  const updateDevice = async (patch: Partial<DeviceStatus>) => {
    if (!user) return;
    const { data, error } = await supabase
      .from('device_status').update({ ...patch, updated_at: new Date().toISOString() }).eq('user_id', user.id).select().single();
    if (!error && data) setDevice(data as DeviceStatus);
    return { error: error?.message ?? null };
  };

  return { device, loading, updateDevice, reload: load };
}

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('notifications').select('*').eq('user_id', user.id)
      .order('created_at', { ascending: false }).limit(20);
    setNotifications((data as AppNotification[]) ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addNotification = async (n: Omit<AppNotification, 'id' | 'user_id' | 'created_at' | 'read'>) => {
    if (!user) return;
    const { data } = await supabase
      .from('notifications').insert({ ...n, user_id: user.id, read: false }).select().single();
    if (data) setNotifications((prev) => [data as AppNotification, ...prev].slice(0, 20));
  };

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  return { notifications, loading, addNotification, markRead, reload: load };
}

export function useLiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function useReminderEngine(medicines: Medicine[], onDue: (m: Medicine) => void) {
  const { user } = useAuth();
  const now = useLiveClock();
  const [activeReminder, setActiveReminder] = useState<Medicine | null>(null);
  const [firedToday, setFiredToday] = useState<Set<string>>(new Set());

  useEffect(() => {
    const dateKey = now.toISOString().slice(0, 10);
    const key = `mg-fired-${user?.id}-${dateKey}`;
    try {
      const stored = sessionStorage.getItem(key);
      setFiredToday(stored ? new Set(JSON.parse(stored)) : new Set());
    } catch { setFiredToday(new Set()); }
  }, [user, now.toISOString().slice(0, 10)]);

  useEffect(() => {
    if (medicines.length === 0) { setActiveReminder(null); return; }
    const today = now.toISOString().slice(0, 10);
    const due = medicines.find((m) => {
      if (!m.active) return false;
      if (m.start_date > today) return false;
      if (m.end_date && m.end_date < today) return false;
      const mins = minutesUntil(m.time, now);
      return mins <= 0 && mins > -15;
    });
    setActiveReminder(due ?? null);

    if (due) {
      const fireKey = `${due.id}-${due.time}`;
      if (!firedToday.has(fireKey)) {
        onDue(due);
        const next = new Set(firedToday);
        next.add(fireKey);
        setFiredToday(next);
        try {
          const dateKey = now.toISOString().slice(0, 10);
          sessionStorage.setItem(`mg-fired-${user?.id}-${dateKey}`, JSON.stringify([...next]));
        } catch { /* noop */ }
      }
    }
  }, [now, medicines, firedToday, onDue, user]);

  return { activeReminder, now };
}
