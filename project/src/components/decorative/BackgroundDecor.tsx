export function EcgLine({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 100" className={className} preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path className="ecg-line animate-ecg-flow"
        d="M0 50 L120 50 L150 50 L160 20 L175 80 L190 50 L210 50 L230 30 L240 70 L255 50 L380 50 L410 50 L420 20 L435 80 L450 50 L470 50 L490 30 L500 70 L515 50 L600 50"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloudIcon({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 70" className={className} style={style} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 56c-8 0-14-6-14-13s6-13 14-13c1-8 8-14 17-14 8 0 15 5 17 12 2-1 4-1 6-1 8 0 15 6 15 14s-7 15-15 15H30z"
        fill="currentColor" opacity="0.18" />
      <path d="M30 56c-8 0-14-6-14-13s6-13 14-13c1-8 8-14 17-14 8 0 15 5 17 12 2-1 4-1 6-1 8 0 15 6 15 14s-7 15-15 15H30z"
        stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
    </svg>
  );
}

function WifiIcon({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 80 60" className={className} style={style} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 22C20 10 60 10 72 22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      <path d="M18 32C28 22 52 22 62 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      <path d="M28 42C34 36 46 36 52 42" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <circle cx="40" cy="50" r="3.5" fill="currentColor" />
    </svg>
  );
}

export function BackgroundDecor({ variant = 'app' }: { variant?: 'auth' | 'app' }) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute inset-0 bg-grid opacity-60" />
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-royal-200/30 blur-3xl animate-float" />
      <div className="absolute top-1/3 -left-32 w-80 h-80 rounded-full bg-sky-200/40 blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-royal-100/40 blur-3xl animate-float" style={{ animationDelay: '4s' }} />
      <CloudIcon className="absolute top-10 right-[12%] w-24 text-royal-400 animate-float" />
      <CloudIcon className="absolute bottom-24 left-[8%] w-16 text-sky-400 animate-float" style={{ animationDelay: '3s' }} />
      {variant === 'auth' && (
        <WifiIcon className="absolute bottom-16 right-[18%] w-20 text-royal-400 animate-float" style={{ animationDelay: '1.5s' }} />
      )}
      <EcgLine className="absolute bottom-0 left-0 w-full h-16 text-royal-300/40" />
    </div>
  );
}
