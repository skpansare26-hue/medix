import { HeartPulse } from 'lucide-react';

export function Logo({ size = 'md', showText = true }: { size?: 'sm' | 'md' | 'lg'; showText?: boolean }) {
  const dim = { sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-14 h-14' }[size];
  const iconSize = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-7 h-7' }[size];
  const textSize = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl' }[size];
  return (
    <div className="flex items-center gap-2.5">
      <div className={`${dim} rounded-xl bg-royal-gradient flex items-center justify-center shadow-glow shrink-0`}>
        <HeartPulse className={`${iconSize} text-white`} />
      </div>
      {showText && (
        <div className="leading-none">
          <span className={`${textSize} font-extrabold text-slate-800 tracking-tight`}>MediGuardian</span>
          <span className={`${textSize} font-extrabold text-royal-600`}>360</span>
        </div>
      )}
    </div>
  );
}
