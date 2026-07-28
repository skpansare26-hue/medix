import { useMemo } from 'react';
import { CalendarClock, Pill, Plus, Trash2, CheckCircle2, XCircle, Hourglass } from 'lucide-react';
import { useMedicines, useHistory, useLiveClock } from '@/hooks/useData';
import { SectionCard, StatusBadge, EmptyState } from '@/components/ui/Card';
import { formatTime12, timeUntil, todayISO } from '@/lib/utils';
import { Link } from '@/router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/components/ui/Toast';

export function SchedulePage() {
  const { medicines, loading, deleteMedicine, reload } = useMedicines();
  const { history, markTaken, reload: reloadHistory } = useHistory();
  const { user } = useAuth();
  const now = useLiveClock();
  const today = todayISO();

  const sorted = useMemo(() => [...medicines].sort((a, b) => a.time.localeCompare(b.time)), [medicines]);

  const handleTake = async (medId: string, medName: string, dosage: string, time: string) => {
    const { data } = await supabase
      .from('medicine_history').select('id').eq('user_id', user!.id).eq('medicine_id', medId)
      .eq('scheduled_date', today).eq('scheduled_time', time).maybeSingle();
    if (data) await markTaken(data.id);
    else await supabase.from('medicine_history').insert({ user_id: user!.id, medicine_id: medId, medicine_name: medName, dosage, scheduled_date: today, scheduled_time: time, status: 'taken', taken_at: new Date().toISOString() });
    toast('success', `Marked ${medName} as taken.`);
    reloadHistory();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Remove ${name} from your schedule?`)) return;
    const { error } = await deleteMedicine(id);
    if (error) toast('error', error);
    else { toast('success', `${name} removed.`); reload(); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Medicine Schedule</h2>
          <p className="text-sm text-slate-500">All your scheduled medications.</p>
        </div>
        <Link to="/add" className="btn-primary !py-2.5"><Plus className="w-4 h-4" /> Add Medicine</Link>
      </div>

      <SectionCard icon={CalendarClock}>
        {loading ? (
          <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-20 rounded-xl bg-royal-50/40 animate-pulse-soft" />)}</div>
        ) : sorted.length === 0 ? (
          <EmptyState icon={Pill} title="No medicines yet" description="Add your first medicine to build your schedule." action={<Link to="/add" className="btn-primary !py-2.5"><Plus className="w-4 h-4" /> Add Medicine</Link>} />
        ) : (
          <div className="space-y-3">
            {sorted.map((m) => {
              const hist = history.find((h) => h.medicine_id === m.id && h.scheduled_date === today && h.scheduled_time === m.time);
              const status = hist?.status ?? 'pending';
              const isActive = m.active && (!m.end_date || m.end_date >= today) && m.start_date <= today;
              return (
                <div key={m.id} className="flex items-center gap-3 p-4 rounded-2xl bg-royal-50/40 hover:bg-royal-50/70 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-white border border-royal-100 flex items-center justify-center shrink-0"><Pill className="w-6 h-6 text-royal-500" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-slate-800 truncate">{m.name}</p>
                      {!isActive && <StatusBadge variant="neutral">Inactive</StatusBadge>}
                    </div>
                    <p className="text-sm text-slate-500">{m.dosage} · {formatTime12(m.time)} · {m.frequency}</p>
                    <p className="text-xs text-slate-400 mt-0.5">From {m.start_date}{m.end_date ? ` to ${m.end_date}` : ' (ongoing)'}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {status === 'taken' ? <StatusBadge variant="success" dot><CheckCircle2 className="w-3 h-3" /> Taken</StatusBadge>
                      : status === 'missed' ? <StatusBadge variant="danger" dot><XCircle className="w-3 h-3" /> Missed</StatusBadge>
                      : <StatusBadge variant="warning" dot pulse><Hourglass className="w-3 h-3" /> {timeUntil(m.time, now)}</StatusBadge>}
                    <div className="flex gap-1">
                      {status === 'pending' && isActive && (
                        <button onClick={() => handleTake(m.id, m.name, m.dosage, m.time)} className="px-3 py-1.5 rounded-lg bg-mint-500/10 text-mint-600 text-xs font-semibold hover:bg-mint-500/20 transition-colors">Mark taken</button>
                      )}
                      <button onClick={() => handleDelete(m.id, m.name)} className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500/20 transition-colors" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
