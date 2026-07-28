import { Cpu, Wifi, Battery, RefreshCw, Power, Signal, Clock } from 'lucide-react';
import { useDeviceStatus } from '@/hooks/useData';
import { SectionCard, StatusBadge, StatCard } from '@/components/ui/Card';
import { relativeTime, formatDate } from '@/lib/utils';
import { toast } from '@/components/ui/Toast';

export function DevicePage() {
  const { device, loading, updateDevice } = useDeviceStatus();

  const handleToggle = async () => {
    if (!device) return;
    const res = await updateDevice({ online: !device.online, last_sync: new Date().toISOString() });
    if (res?.error) toast('error', res.error); else toast('success', `Device ${!device.online ? 'online' : 'offline'}.`);
  };

  const handleSync = async () => {
    const res = await updateDevice({ last_sync: new Date().toISOString() });
    if (res?.error) toast('error', res.error); else toast('success', 'Device synced.');
  };

  if (loading || !device) {
    return <div className="space-y-4">{[0, 1].map((i) => <div key={i} className="h-32 rounded-3xl bg-royal-50/40 animate-pulse-soft" />)}</div>;
  }

  const batteryTone = device.battery_pct > 50 ? 'mint' : device.battery_pct > 20 ? 'amber' : 'rose';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Device Status</h2>
        <p className="text-sm text-slate-500">Monitor your ESP8266 medicine reminder device.</p>
      </div>

      {/* Hero device card */}
      <div className="relative overflow-hidden rounded-3xl bg-royal-gradient p-6 sm:p-8 text-white shadow-glow animate-fade-up">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center ${device.online ? 'animate-pulse-soft' : ''}`}>
              <Cpu className="w-8 h-8" />
            </div>
            <div>
              <p className="text-white/70 text-sm font-medium">ESP8266 Medicine Reminder</p>
              <p className="text-2xl font-extrabold">MG-360-{device.user_id.slice(0, 6).toUpperCase()}</p>
              <p className="text-white/70 text-sm mt-1">Last sync: {relativeTime(device.last_sync)}</p>
            </div>
          </div>
          <div className="text-right">
            <StatusBadge variant={device.online ? 'success' : 'danger'} dot pulse className="!bg-white/20 !text-white">
              {device.online ? 'Online' : 'Offline'}
            </StatusBadge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Power} label="Status" value={device.online ? 'Online' : 'Offline'} tone={device.online ? 'mint' : 'rose'} />
        <StatCard icon={Battery} label="Battery" value={`${device.battery_pct}%`} tone={batteryTone} sublabel={device.battery_pct > 20 ? 'Healthy' : 'Low — charge soon'} />
        <StatCard icon={Wifi} label="Wi-Fi" value={device.wifi_connected ? 'Connected' : 'Disconnected'} tone={device.wifi_connected ? 'mint' : 'rose'} />
        <StatCard icon={Clock} label="Last Sync" value={relativeTime(device.last_sync)} tone="royal" sublabel={formatDate(device.last_sync)} />
      </div>

      <SectionCard title="Controls" icon={RefreshCw}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button onClick={handleSync} className="flex items-center gap-3 p-4 rounded-2xl bg-royal-50/60 hover:bg-royal-50 transition-colors text-left">
            <div className="w-11 h-11 rounded-xl bg-white border border-royal-100 flex items-center justify-center"><RefreshCw className="w-5 h-5 text-royal-600" /></div>
            <div><p className="font-semibold text-slate-800">Sync Now</p><p className="text-sm text-slate-500">Update last sync time</p></div>
          </button>
          <button onClick={handleToggle} className="flex items-center gap-3 p-4 rounded-2xl bg-royal-50/60 hover:bg-royal-50 transition-colors text-left">
            <div className="w-11 h-11 rounded-xl bg-white border border-royal-100 flex items-center justify-center"><Power className="w-5 h-5 text-royal-600" /></div>
            <div><p className="font-semibold text-slate-800">{device.online ? 'Go Offline' : 'Go Online'}</p><p className="text-sm text-slate-500">Toggle device power</p></div>
          </button>
        </div>
      </SectionCard>

      <SectionCard title="Diagnostics" icon={Signal}>
        <div className="space-y-3">
          <DiagRow label="Firmware" value="v2.4.1" />
          <DiagRow label="Buzzer" value={device.online ? 'Ready' : 'Standby'} ok={device.online} />
          <DiagRow label="LED Indicator" value={device.online ? 'Ready' : 'Standby'} ok={device.online} />
          <DiagRow label="Cloud Connection" value={device.online ? 'Active' : 'Inactive'} ok={device.online} />
        </div>
      </SectionCard>
    </div>
  );
}

function DiagRow({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-royal-50 last:border-0">
      <span className="text-sm text-slate-600">{label}</span>
      <span className={`text-sm font-semibold ${ok === undefined ? 'text-slate-700' : ok ? 'text-mint-600' : 'text-slate-400'}`}>{value}</span>
    </div>
  );
}
