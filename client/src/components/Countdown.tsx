import { useEffect, useState } from 'react';
import { AlarmClock } from 'lucide-react';

/** Milliseconds left until a server deadline, corrected for clock skew. */
export function useRemaining(deadline: number, skew: number, active = true) {
  const calc = () => Math.max(0, deadline - (Date.now() + skew));
  const [remaining, setRemaining] = useState(calc);
  useEffect(() => {
    setRemaining(calc());
    if (!active) return;
    const id = setInterval(() => setRemaining(calc()), 100);
    return () => clearInterval(id);
  }, [deadline, skew, active]); // eslint-disable-line react-hooks/exhaustive-deps
  return remaining;
}

interface Props { deadline: number; skew: number; timeLimit: number; variant?: 'pill' | 'ring' | 'bar' }

export function Countdown({ deadline, skew, timeLimit, variant = 'pill' }: Props) {
  const remaining = useRemaining(deadline, skew);
  const secs = Math.ceil(remaining / 1000);
  const pct = Math.min(1, remaining / (timeLimit * 1000));
  const urgent = secs <= 5;

  if (variant === 'ring') {
    const r = 44, c = 2 * Math.PI * r;
    return (
      <div className={`relative grid h-28 w-28 shrink-0 place-items-center ${urgent && secs > 0 ? 'animate-wiggle' : ''}`} role="timer" aria-label={`${secs} seconds remaining`}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={r} fill="#fff" stroke="#1C1530" strokeWidth="10" />
          <circle cx="50" cy="50" r={r} fill="none" stroke={urgent ? '#F0445A' : '#FFC233'} strokeWidth="6"
            strokeDasharray={c} strokeDashoffset={c * (1 - pct)} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.1s linear' }} />
        </svg>
        <span className={`relative font-display text-4xl font-extrabold tabular-nums ${urgent ? 'text-coral' : 'text-ink'}`}>{secs}</span>
      </div>
    );
  }

  if (variant === 'bar') {
    return (
      <div className="h-4 overflow-hidden rounded-full border-2 border-ink bg-white/15" aria-hidden>
        <div className={`h-full rounded-full ${urgent ? 'bg-coral' : 'bg-sun'}`} style={{ width: `${pct * 100}%`, transition: 'width 0.1s linear' }} />
      </div>
    );
  }

  return (
    <span role="timer" aria-label={`${secs} seconds remaining`}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1.5 font-display text-lg font-extrabold tabular-nums shadow-pop-ink
        ${urgent ? 'animate-wiggle bg-coral text-white' : 'bg-white text-ink'}`}>
      <AlarmClock className="h-5 w-5" aria-hidden />
      0:{String(secs).padStart(2, '0')}
    </span>
  );
}
