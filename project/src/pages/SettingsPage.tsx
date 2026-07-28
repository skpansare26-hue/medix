import { useState } from 'react';
import { Settings as SettingsIcon, User, Phone, Calendar, Bell, Shield, LogOut, Loader2, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { SectionCard, StatusBadge } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { useRouter } from '@/router';
import { requestNotificationPermission } from '@/lib/utils';

export function SettingsPage() {
  const { profile, user, refreshProfile, signOut } = useAuth();
  const { navigate } = useRouter();
  const [form, setForm] = useState({ full_name: profile?.full_name ?? '', age: String(profile?.age ?? ''), phone: profile?.phone ?? '' });
  const [saving, setSaving] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(typeof Notification !== 'undefined' && Notification.permission === 'granted');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name.trim(), age: parseInt(form.age, 10), phone: form.phone.trim(),
    }).eq('id', user!.id);
    setSaving(false);
    if (error) toast('error', error.message);
    else { toast('success', 'Profile updated.'); refreshProfile(); }
  };

  const handleEnableNotif = async () => {
    const ok = await requestNotificationPermission();
    setNotifEnabled(ok);
    if (ok) toast('success', 'Browser notifications enabled.'); else toast('error', 'Notification permission denied.');
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Settings</h2>
        <p className="text-sm text-slate-500">Manage your profile and preferences.</p>
      </div>

      <SectionCard title="Profile" icon={User}>
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="label-text">Full Name</label>
            <div className="relative"><User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" /><input required value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))} className="input-field pl-11" /></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Age</label>
              <div className="relative"><Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" /><input required type="number" value={form.age} onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))} className="input-field pl-11" /></div>
            </div>
            <div>
              <label className="label-text">Phone</label>
              <div className="relative"><Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" /><input required type="tel" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="input-field pl-11" /></div>
            </div>
          </div>
          <div>
            <label className="label-text">Email</label>
            <input value={user?.email ?? ''} disabled className="input-field bg-slate-50 text-slate-400 cursor-not-allowed" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-5 h-5" /> Save Changes</>}</button>
        </form>
      </SectionCard>

      <SectionCard title="Notifications" icon={Bell}>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-slate-800">Browser Notifications</p>
            <p className="text-sm text-slate-500">Get reminded even when this tab is in the background.</p>
          </div>
          {notifEnabled ? <StatusBadge variant="success" dot>Enabled</StatusBadge> : <button onClick={handleEnableNotif} className="btn-secondary !py-2"><Bell className="w-4 h-4" /> Enable</button>}
        </div>
      </SectionCard>

      <SectionCard title="Security" icon={Shield}>
        <div className="flex items-center justify-between">
          <div><p className="font-semibold text-slate-800">Account</p><p className="text-sm text-slate-500">Sign out of MediGuardian 360.</p></div>
          <button onClick={handleSignOut} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 text-rose-600 font-semibold hover:bg-rose-500/20 transition-colors"><LogOut className="w-4 h-4" /> Sign Out</button>
        </div>
      </SectionCard>

      <div className="flex items-center justify-center gap-2 text-slate-400 text-sm py-2">
        <SettingsIcon className="w-4 h-4" /> MediGuardian 360 · v1.0.0
      </div>
    </div>
  );
}
