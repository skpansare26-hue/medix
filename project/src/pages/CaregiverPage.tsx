import { useEffect, useState } from 'react';
import { HeartHandshake, Phone, User, Save, Loader2, Mail, Bell, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { SectionCard, StatusBadge } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { RELATIONSHIPS, type Relationship } from '@/types/database';

export function CaregiverPage() {
  const { caregiver, user, refreshProfile } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', relationship: 'Spouse' as Relationship });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (caregiver) setForm({ name: caregiver.name, phone: caregiver.phone, relationship: caregiver.relationship });
  }, [caregiver]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = { name: form.name.trim(), phone: form.phone.trim(), relationship: form.relationship };
    const { error } = caregiver
      ? await supabase.from('caregivers').update(payload).eq('user_id', user!.id)
      : await supabase.from('caregivers').insert({ ...payload, user_id: user!.id });
    setLoading(false);
    if (error) toast('error', error.message);
    else { toast('success', 'Caregiver details saved.'); refreshProfile(); }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Caregiver</h2>
        <p className="text-sm text-slate-500">Your emergency contact for missed-dose alerts.</p>
      </div>

      <div className="premium-card p-6 animate-fade-up">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-mint-500/10 flex items-center justify-center text-mint-600"><HeartHandshake className="w-8 h-8" /></div>
          <div className="flex-1">
            <p className="font-bold text-slate-800 text-lg">{caregiver?.name ?? 'Not set'}</p>
            <p className="text-sm text-slate-500">{caregiver?.relationship ?? '—'} · {caregiver?.phone ?? '—'}</p>
          </div>
          <StatusBadge variant="success" dot pulse>Active</StatusBadge>
        </div>
      </div>

      <SectionCard title="Caregiver Details" icon={User}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label-text">Caregiver Name</label>
            <div className="relative"><User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" /><input required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="input-field pl-11" placeholder="Jane Doe" /></div>
          </div>
          <div>
            <label className="label-text">Phone Number</label>
            <div className="relative"><Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" /><input required type="tel" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="input-field pl-11" placeholder="+1 555 000 0000" /></div>
          </div>
          <div>
            <label className="label-text">Relationship</label>
            <select value={form.relationship} onChange={(e) => setForm((p) => ({ ...p, relationship: e.target.value as Relationship }))} className="input-field">{RELATIONSHIPS.map((r) => <option key={r} value={r}>{r}</option>)}</select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save Caregiver</>}</button>
        </form>
      </SectionCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InfoTile icon={Bell} title="Auto-Alert" desc="Caregiver is notified if a dose is missed for 15 minutes." />
        <InfoTile icon={ShieldCheck} title="Privacy" desc="Your caregiver only receives missed-dose alerts, nothing else." />
      </div>
    </div>
  );
}

function InfoTile({ icon: Icon, title, desc }: { icon: typeof Mail; title: string; desc: string }) {
  return (
    <div className="premium-card p-5">
      <div className="w-10 h-10 rounded-xl bg-royal-50 flex items-center justify-center mb-3"><Icon className="w-5 h-5 text-royal-600" /></div>
      <p className="font-semibold text-slate-800">{title}</p>
      <p className="text-sm text-slate-500 mt-1">{desc}</p>
    </div>
  );
}
