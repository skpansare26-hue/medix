import { useEffect, useMemo, useState } from 'react';
import { History, CheckCircle2, XCircle, Hourglass, Filter } from 'lucide-react';
import { useHistory } from '@/hooks/useData';
import { SectionCard, StatusBadge, EmptyState, StatCard } from '@/components/ui/Card';
import { formatTime12, formatDate, relativeTime, todayISO } from '@/lib/utils';
import { DoseStatus } from '@/types/database';

export function HistoryPage() {
  const { history, loading, reload } = useHistory();
  const [filter, setFilter] = useState<'all' | DoseStatus>('all');

  useEffect(() => {
    const handler = () => reload();
    window.addEventListener('mg-history-reload', handler);
    return () => window.removeEventListener('mg-history-reload', handler);
  }, [reload]);

  const today = todayISO();
  const todayHistory = history.filter((h) => h.scheduled_date === today);
  const taken = todayHistory.filter((h) => h.status === 'taken').length;
  const missed = todayHistory.filter((h) => h.status === 'missed').length;
  const pending = todayHistory.filter((h) => h.status === 'pending').length;

  const filtered = useMemo(() => filter === 'all' ? history : history.filter((h) => h.status === filter), [history, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const h of filtered) {
      const arr = map.get(h.scheduled_date) ?? [];
      arr.push(h); map.set(h.scheduled_date, arr);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Medicine History</h2>
        <p className="text-sm text-slate-500">Track every dose over time.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={CheckCircle2} label="Taken Today" value={taken} tone="mint" />
        <StatCard icon={Hourglass} label="Pending Today" value={pending} tone="amber" />
        <StatCard icon={XCircle} label="Missed Today" value={missed} tone="rose" />
      </div>

      <SectionCard icon={History} action={
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          {(['all', 'taken', 'missed', 'pending'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${filter === f ? 'bg-royal-gradient text-white shadow-glow' : 'bg-royal-50/60 text-slate-600 hover:bg-royal-50'}`}>{f}</button>
          ))}
        </div>
      }>
        {loading ? (
          <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-16 rounded-xl bg-royal-50/40 animate-pulse-soft" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={History} title="No history found" description="Your medication history will appear here." />
        ) : (
          <div className="space-y-6">
            {grouped.map(([date, items]) => (
              <div key={date}>
                <p className="text-sm font-bold text-slate-500 mb-2 sticky top-0 bg-white/80 backdrop-blur py-1">{formatDate(date)}{date === today && <span className="ml-2 text-royal-600">· Today</span>}</p>
                <div className="space-y-2">
                  {items.map((h) => (
                    <div key={h.id} className="flex items-center gap-3 p-3 rounded-xl bg-royal-50/40 hover:bg-royal-50/70 transition-colors">
                      {h.status === 'taken' ? <CheckCircle2 className="w-5 h-5 text-mint-500 shrink-0" /> : h.status === 'missed' ? <XCircle className="w-5 h-5 text-rose-500 shrink-0" /> : <Hourglass className="w-5 h-5 text-amber-500 shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{h.medicine_name}</p>
                        <p className="text-xs text-slate-400">{formatTime12(h.scheduled_time)}{h.dosage ? ` · ${h.dosage}` : ''}{h.taken_at ? ` · taken ${relativeTime(h.taken_at)}` : ''}</p>
                      </div>
                      <StatusBadge variant={h.status === 'taken' ? 'success' : h.status === 'missed' ? 'danger' : 'warning'}>{h.status}</StatusBadge>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
