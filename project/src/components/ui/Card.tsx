import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

const badgeStyles = {
  success: 'bg-mint-500/10 text-mint-600',
  warning: 'bg-amber-500/10 text-amber-500',
  danger: 'bg-rose-500/10 text-rose-600',
  info: 'bg-royal-500/10 text-royal-700',
  neutral: 'bg-slate-100 text-slate-600',
} as const;

const dotStyles = {
  success: 'bg-mint-500', warning: 'bg-amber-500',
  danger: 'bg-rose-500', info: 'bg-royal-500', neutral: 'bg-slate-400',
} as const;

export function StatusBadge({ variant, children, dot, pulse, className = '' }: {
  variant: keyof typeof badgeStyles; children: ReactNode; dot?: boolean; pulse?: boolean; className?: string;
}) {
  return (
    <span className={`chip ${badgeStyles[variant]} ${className}`}>
      {dot && <span className={`status-dot ${dotStyles[variant]} ${pulse ? 'animate-pulse-soft' : ''}`} />}
      {children}
    </span>
  );
}

const toneClasses = {
  royal: 'from-royal-500/10 to-royal-500/5 text-royal-700',
  mint: 'from-mint-500/10 to-mint-500/5 text-mint-600',
  amber: 'from-amber-500/10 to-amber-500/5 text-amber-500',
  rose: 'from-rose-500/10 to-rose-500/5 text-rose-600',
  sky: 'from-sky-400/10 to-sky-400/5 text-sky-500',
} as const;

export function StatCard({ icon: Icon, label, value, sublabel, tone = 'royal' }: {
  icon: LucideIcon; label: string; value: ReactNode; sublabel?: string; tone?: keyof typeof toneClasses;
}) {
  return (
    <div className="premium-card p-5 animate-fade-up">
      <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${toneClasses[tone]} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-0.5">{value}</p>
      {sublabel && <p className="text-xs text-slate-400 mt-1">{sublabel}</p>}
    </div>
  );
}

export function SectionCard({ title, icon: Icon, action, children, className = '' }: {
  title?: string; icon?: LucideIcon; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <div className={`premium-card p-5 sm:p-6 animate-fade-up ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            {Icon && <div className="w-9 h-9 rounded-xl bg-royal-50 flex items-center justify-center"><Icon className="w-5 h-5 text-royal-600" /></div>}
            {title && <h3 className="font-bold text-slate-800 text-lg">{title}</h3>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: {
  icon: LucideIcon; title: string; description?: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-2xl bg-royal-50 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-royal-400" />
      </div>
      <h4 className="font-semibold text-slate-700">{title}</h4>
      {description && <p className="text-sm text-slate-400 mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
