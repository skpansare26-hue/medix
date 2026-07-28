import { useEffect, useState } from 'react';
import { BellRing, Check, X, AlertTriangle } from 'lucide-react';
import { Medicine } from '@/types/database';
import { formatTime12, minutesUntil } from '@/lib/utils';
import { useLiveClock } from '@/hooks/useData';

export function ReminderBanner({ reminder, onConfirm, onDismiss }: {
  reminder: Medicine | null;
  onConfirm: (m: Medicine) => void;
  onDismiss: () => void;
}) {
  const now = useLiveClock();
  const [overdue, setOverdue] = useState(false);

  useEffect(() => {
    if (!reminder) { setOverdue(false); return; }
    const overdueMins = -minutesUntil(reminder.time, now);
    setOverdue(overdueMins >= 10);
  }, [reminder, now]);

  if (!reminder) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-2rem)] max-w-lg animate-fade-up">
      <div className={`rounded-2xl shadow-cardHover border overflow-hidden ${overdue ? 'bg-rose-50/95 border-rose-200' : 'bg-white/95 border-royal-200'}`}>
        <div className={`h-1.5 ${overdue ? 'bg-rose-500' : 'bg-royal-gradient'}`} />
        <div className="p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${overdue ? 'bg-rose-500/15 text-rose-600' : 'bg-royal-500/15 text-royal-600'}`}>
              {overdue ? <AlertTriangle className="w-6 h-6" /> : <BellRing className="w-6 h-6 animate-pulse-soft" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-bold text-sm ${overdue ? 'text-rose-700' : 'text-royal-700'}`}>
                {overdue ? 'Overdue — caregiver will be notified' : 'Medicine Reminder'}
              </p>
              <p className="text-lg font-bold text-slate-800 mt-0.5 truncate">{reminder.name} · {reminder.dosage}</p>
              <p className="text-sm text-slate-500">Scheduled at {formatTime12(reminder.time)}</p>
            </div>
            <button onClick={onDismiss} className="text-slate-400 hover:text-slate-600 p-1" aria-label="Dismiss"><X className="w-5 h-5" /></button>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={() => onConfirm(reminder)} className="btn-primary flex-1 !py-2.5">
              <Check className="w-5 h-5" /> I took it
            </button>
            <button onClick={onDismiss} className="btn-secondary !py-2.5 !px-4">Snooze</button>
          </div>
        </div>
      </div>
    </div>
  );
}
