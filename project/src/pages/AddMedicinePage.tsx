import { useState } from 'react';
import { Pill, Clock, Calendar, Repeat, Save, Loader2, ArrowLeft, CalendarDays } from 'lucide-react';
import { useMedicines } from '@/hooks/useData';
import { SectionCard } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { FREQUENCIES, type Frequency } from '@/types/database';
import { todayISO } from '@/lib/utils';
import { Link, useRouter } from '@/router';

export function AddMedicinePage() {
  const { addMedicine } = useMedicines();
  const { navigate } = useRouter();
  const [form, setForm] = useState({
    name: '', dosage: '', time: '08:00', frequency: 'Once daily' as Frequency,
    start_date: todayISO(), end_date: '',
  });
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.dosage.trim()) { toast('error', 'Please fill in medicine name and dosage.'); return; }
    setLoading(true);
    const { error } = await addMedicine({
      name: form.name.trim(), dosage: form.dosage.trim(), time: form.time,
      frequency: form.frequency, start_date: form.start_date,
      end_date: form.end_date || null,
    });
    setLoading(false);
    if (error) toast('error', error);
    else { toast('success', `${form.name} added to your schedule.`); navigate('/schedule'); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/" className="w-10 h-10 rounded-xl bg-white border border-royal-100 flex items-center justify-center text-slate-600 hover:text-royal-600 hover:border-royal-200 transition-all"><ArrowLeft className="w-5 h-5" /></Link>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Add Medicine</h2>
          <p className="text-sm text-slate-500">Schedule a new medication with reminders.</p>
        </div>
      </div>

      <SectionCard>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label-text">Medicine Name</label>
            <div className="relative">
              <Pill className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input required value={form.name} onChange={(e) => set('name', e.target.value)} className="input-field pl-11" placeholder="e.g. Metformin" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Dosage</label>
              <input required value={form.dosage} onChange={(e) => set('dosage', e.target.value)} className="input-field" placeholder="e.g. 500 mg" />
            </div>
            <div>
              <label className="label-text">Time</label>
              <div className="relative">
                <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="time" required value={form.time} onChange={(e) => set('time', e.target.value)} className="input-field pl-11" />
              </div>
            </div>
          </div>

          <div>
            <label className="label-text">Frequency</label>
            <div className="relative">
              <Repeat className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              <select value={form.frequency} onChange={(e) => set('frequency', e.target.value)} className="input-field pl-11">
                {FREQUENCIES.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Start Date</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                <input type="date" required value={form.start_date} onChange={(e) => set('start_date', e.target.value)} className="input-field pl-11" />
              </div>
            </div>
            <div>
              <label className="label-text">End Date <span className="text-slate-400 font-normal">(optional)</span></label>
              <div className="relative">
                <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                <input type="date" value={form.end_date} onChange={(e) => set('end_date', e.target.value)} className="input-field pl-11" />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save Medicine</>}
            </button>
            <Link to="/schedule" className="btn-secondary">Cancel</Link>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
