import { useEffect, useMemo } from 'react';
import { Pill, Clock, CheckCircle2, XCircle, Hourglass, Calendar, Activity, Cpu, HeartHandshake, Battery, Wifi, ArrowRight, Timer } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useMedicines, useHistory, useDeviceStatus, useLiveClock } from '@/hooks/useData';
import { StatCard, SectionCard, StatusBadge, EmptyState } from '@/components/ui/Card';
import { EcgLine } from '@/components/decorative/BackgroundDecor';
import { formatTime12, timeUntil, todayISO, relativeTime } from '@/lib/utils';
import { Link } from '@/router';
import { Medicine } from '@/types/database';

export function DashboardPage() {
  const { profile, caregiver } = useAuth();
  const { medicines, loading: medLoading } = useMedicines();
  const { history, reload: reloadHistory } = useHistory();
  const { device } = useDeviceStatus();
  const now = useLiveClock();

  useEffect(() => {
    const handler = () => reloadHistory();
    window.addEventListener('mg-history-reload', handler);
    return () => window.removeEventListener('mg-history-reload', handler);
  }, [reloadHistory]);

  const today = todayISO();
  const todayHistory = useMemo(() => history.filter((h) => h.scheduled_date === today), [history, today]);
  const taken = todayHistory.filter((h) => h.status === 'taken').length;
  const pending = todayHistory.filter((h) => h.status === 'pending').length;
  const missed = todayHistory.filter((h) => h.status === 'missed').length;

  const activeMedicines = medicines.filter((m) => m.active && (!m.end_date || m.end_date >= today) && m.start_date <= today);
  const sortedByTime = [...activeMedicines].sort((a, b) => a.time.localeCompare(b.time));
  const nextDose = sortedByTime.find((m) => {
    const [h, min] = m.time.split(':').map(Number);
    const t = new Date(now); t.setHours(h, min, 0, 0);
    return t.getTime() > now.getTime();
  }) ?? sortedByTime[0];

  const adherence = todayHistory.length > 0 ? Math.round((taken / todayHistory.length) * 100) : 0;
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';

  return (
    <div className="space-y-6">
      {/* Welcome card */}
      <div className="relative overflow-hidden rounded-3xl bg-royal-gradient p-6 sm:p-8 text-white shadow-glow animate-fade-up">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="absolute -right-8 -bottom-8 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10">
          <p className="text-white/70 font-medium text-sm">{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">Hello, {firstName}!</h2>
          <p className="text-white/80 mt-2 max-w-lg">Here's your medication overview for today. You've taken {taken} of {todayHistory.length} doses so far.</p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Link to="/add" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-royal-700 font-semibold hover:bg-royal-50 transition-all active:scale-[0.98]">
              <Pill className="w-4 h-4" /> Add Medicine
            </Link>
            <Link to="/schedule" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 backdrop-blur text-white font-semibold border border-white/20 hover:bg-white/25 transition-all active:scale-[0.98]">
              <Calendar className="w-4 h-4" /> View Schedule
            </Link>
          </div>
        </div>
        <EcgLine className="absolute bottom-0 left-0 w-full h-10 text-white/20" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CheckCircle2} label="Taken Today" value={taken} sublabel={`${todayHistory.length} total doses`} tone="mint" />
        <StatCard icon={Hourglass} label="Pending" value={pending} sublabel="awaiting confirmation" tone="amber" />
        <StatCard icon={XCircle} label="Missed" value={missed} sublabel={missed === 0 ? 'Perfect so far!' : 'needs attention'} tone="rose" />
        <StatCard icon={Activity} label="Adherence" value={`${adherence}%`} sublabel="today's rate" tone="royal" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: next reminder + today's medicines */}
        <div className="lg:col-span-2 space-y-6">
          {/* Next reminder countdown */}
          <div className="premium-card p-6 animate-fade-up">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-royal-50 flex items-center justify-center"><Timer className="w-5 h-5 text-royal-600" /></div>
              <h3 className="font-bold text-slate-800 text-lg">Next Reminder</h3>
            </div>
            {nextDose ? (
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-royal-gradient flex items-center justify-center shadow-glow">
                    <Pill className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-lg">{nextDose.name}</p>
                    <p className="text-sm text-slate-500">{nextDose.dosage} · {nextDose.frequency}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-extrabold text-royal-600 tabular-nums">{timeUntil(nextDose.time, now)}</p>
                  <p className="text-sm text-slate-400">at {formatTime12(nextDose.time)}</p>
                </div>
              </div>
            ) : (
              <EmptyState icon={Pill} title="No upcoming reminders" description="Add a medicine to start getting reminders." action={<Link to="/add" className="btn-primary !py-2.5"><Pill className="w-4 h-4" /> Add Medicine</Link>} />
            )}
          </div>

          {/* Today's medicines */}
          <SectionCard title="Today's Medicines" icon={Pill} action={<Link to="/schedule" className="btn-ghost text-sm">View all <ArrowRight className="w-4 h-4" /></Link>}>
            {medLoading ? <SkeletonRows /> : activeMedicines.length === 0 ? (
              <EmptyState icon={Pill} title="No medicines scheduled" description="Add your first medicine to see it here." action={<Link to="/add" className="btn-primary !py-2.5"><Pill className="w-4 h-4" /> Add Medicine</Link>} />
            ) : (
              <div className="space-y-2">
                {sortedByTime.map((m) => {
                  const hist = todayHistory.find((h) => h.medicine_id === m.id && h.scheduled_time === m.time);
                  const status = hist?.status ?? 'pending';
                  return <MedicineRow key={m.id} medicine={m} status={status} now={now} />;
                })}
              </div>
            )}
          </SectionCard>
        </div>

        {/* Right column: patient profile, device, caregiver, recent activity */}
        <div className="space-y-6">
          {/* Patient profile */}
          <SectionCard title="Patient Profile" icon={Activity}>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-royal-gradient flex items-center justify-center text-white font-extrabold text-2xl shadow-glow">
                {profile?.full_name?.charAt(0).toUpperCase() ?? '?'}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-800 text-lg truncate">{profile?.full_name ?? '—'}</p>
                <p className="text-sm text-slate-500">{profile?.age ?? '—'} years old</p>
                <p className="text-sm text-slate-400 truncate">{profile?.phone ?? '—'}</p>
              </div>
            </div>
          </SectionCard>

          {/* Device status mini */}
          <SectionCard title="Device Status" icon={Cpu} action={<Link to="/device" className="btn-ghost text-sm">Details <ArrowRight className="w-4 h-4" /></Link>}>
            <div className="space-y-3">
              <StatusRow icon={Wifi} label="Wi-Fi" value={device?.wifi_connected ? 'Connected' : 'Disconnected'} ok={device?.wifi_connected} />
              <StatusRow icon={Battery} label="Battery" value={device ? `${device.battery_pct}%` : '—'} ok={(device?.battery_pct ?? 0) > 20} />
              <StatusRow icon={Cpu} label="ESP8266" value={device?.online ? 'Online' : 'Offline'} ok={device?.online} />
              <p className="text-xs text-slate-400 pt-1">Last sync: {device ? relativeTime(device.last_sync) : '—'}</p>
            </div>
          </SectionCard>

          {/* Caregiver status */}
          <SectionCard title="Caregiver" icon={HeartHandshake} action={<Link to="/caregiver" className="btn-ghost text-sm">Manage <ArrowRight className="w-4 h-4" /></Link>}>
            {caregiver ? (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-mint-500/10 flex items-center justify-center text-mint-600"><HeartHandshake className="w-6 h-6" /></div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{caregiver.name}</p>
                  <p className="text-xs text-slate-400">{caregiver.relationship}</p>
                  <p className="text-xs text-slate-400 truncate">{caregiver.phone}</p>
                </div>
                <StatusBadge variant="success" dot pulse className="ml-auto">Active</StatusBadge>
              </div>
            ) : <EmptyState icon={HeartHandshake} title="No caregiver set" />}
          </SectionCard>

          {/* Recent activity */}
          <SectionCard title="Recent Activity" icon={Clock} action={<Link to="/history" className="btn-ghost text-sm">All <ArrowRight className="w-4 h-4" /></Link>}>
            {todayHistory.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-6">No activity today</p>
            ) : (
              <div className="space-y-2.5">
                {todayHistory.slice(0, 5).map((h) => (
                  <div key={h.id} className="flex items-center gap-3">
                    {h.status === 'taken' ? <CheckCircle2 className="w-4 h-4 text-mint-500" /> : h.status === 'missed' ? <XCircle className="w-4 h-4 text-rose-500" /> : <Hourglass className="w-4 h-4 text-amber-500" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{h.medicine_name}</p>
                      <p className="text-xs text-slate-400">{formatTime12(h.scheduled_time)} · {h.taken_at ? relativeTime(h.taken_at) : 'pending'}</p>
                    </div>
                    <StatusBadge variant={h.status === 'taken' ? 'success' : h.status === 'missed' ? 'danger' : 'warning'}>{h.status}</StatusBadge>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

function MedicineRow({ medicine, status, now }: { medicine: Medicine; status: string; now: Date }) {
  const badge = status === 'taken' ? <StatusBadge variant="success" dot>Taken</StatusBadge>
    : status === 'missed' ? <StatusBadge variant="danger" dot>Missed</StatusBadge>
    : <StatusBadge variant="warning" dot pulse>Due {timeUntil(medicine.time, now)}</StatusBadge>;
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-royal-50/40 hover:bg-royal-50/70 transition-colors">
      <div className="w-10 h-10 rounded-xl bg-white border border-royal-100 flex items-center justify-center"><Pill className="w-5 h-5 text-royal-500" /></div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-slate-800 truncate">{medicine.name}</p>
        <p className="text-xs text-slate-400">{medicine.dosage} · {formatTime12(medicine.time)}</p>
      </div>
      {badge}
    </div>
  );
}

function StatusRow({ icon: Icon, label, value, ok }: { icon: typeof Wifi; label: string; value: string; ok?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className={`w-4 h-4 ${ok ? 'text-mint-500' : 'text-rose-500'}`} />
      <span className="text-sm text-slate-600 flex-1">{label}</span>
      <span className={`text-sm font-semibold ${ok ? 'text-mint-600' : 'text-rose-600'}`}>{value}</span>
    </div>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-2">
      {[0, 1, 2].map((i) => <div key={i} className="h-16 rounded-xl bg-royal-50/40 animate-pulse-soft" />)}
    </div>
  );
}
