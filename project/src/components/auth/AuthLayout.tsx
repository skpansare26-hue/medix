import { ReactNode } from 'react';
import { BackgroundDecor } from '@/components/decorative/BackgroundDecor';
import { Logo } from '@/components/brand/Logo';
import { EcgLine } from '@/components/decorative/BackgroundDecor';
import { ShieldCheck, BellRing, Cloud } from 'lucide-react';

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="min-h-screen flex">
      <BackgroundDecor variant="auth" />
      {/* Left brand panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 xl:p-16">
        <Logo size="lg" />
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl xl:text-5xl font-extrabold text-slate-800 leading-tight text-balance">
            Smart Care.<br />Timely Medicine.<br /><span className="text-royal-600">Peace of Mind.</span>
          </h1>
          <p className="text-slate-500 mt-4 text-lg">
            Your intelligent medication companion — reminders, history, and caregiver alerts in one beautiful place.
          </p>
          <div className="mt-10 space-y-4">
            {[
              { icon: BellRing, text: 'Real-time medicine reminders with smart alerts' },
              { icon: ShieldCheck, text: 'Caregiver notified automatically if a dose is missed' },
              { icon: Cloud, text: 'Cloud-synced across all your devices, always available' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 animate-fade-up" style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
                <div className="w-10 h-10 rounded-xl bg-white/80 backdrop-blur border border-royal-100 flex items-center justify-center shadow-card">
                  <f.icon className="w-5 h-5 text-royal-600" />
                </div>
                <span className="text-slate-600 font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative h-12 text-royal-300">
          <EcgLine className="w-full h-full" />
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col justify-center px-6 py-10 sm:px-12 lg:max-w-xl lg:mx-auto">
        <div className="lg:hidden mb-8 flex justify-center"><Logo size="md" /></div>
        <div className="w-full max-w-md mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">{title}</h2>
          <p className="text-slate-500 mt-2">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
