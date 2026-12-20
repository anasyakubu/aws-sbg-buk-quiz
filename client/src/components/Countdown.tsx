import { useEffect, useState } from 'react';
import { Img3D } from './three';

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

const mmss = (secs: number) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

interface Props { deadline: number; skew: number; timeLimit: number; variant?: 'pill' | 'ring' }

export function Countdown({ deadline, skew, timeLimit, variant = 'pill' }: Props) {
  const remaining = useRemaining(deadline, skew);
  const secs = Math.ceil(remaining / 1000);
  const pct = Math.min(1, remaining / (timeLimit * 1000));
  const urgent = secs <= 5;

  if (variant === 'ring') {
    const r = 42, c = 2 * Math.PI * r;
    return (
      <div className={`relative grid h-28 w-28 shrink-0 place-items-center rounded-full bg-white shadow-lift ${urgent && secs > 0 ? 'animate-shake' : ''}`} role="timer" aria-label={`${secs} seconds remaining`}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={r} fill="none" stroke="#F1EAFF" strokeWidth="8" />
          <circle cx="50" cy="50" r={r} fill="none" stroke={urgent ? '#EF4444' : '#8B45FF'} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset 0.1s linear' }} />
        </svg>
        <span className={`relative text-4xl font-bold tabular-nums ${urgent ? 'text-bad' : 'text-royal'}`}>{secs}</span>
      </div>
    );
  }

  return (
    <span role="timer" aria-label={`${secs} seconds remaining`}
      className={`inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-[18px] font-bold tabular-nums text-white transition-colors
        ${urgent ? 'bg-bad' : 'bg-violet'} ${urgent && secs > 0 ? 'animate-shake' : ''}`}>
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white"><Img3D name="alarm" size={24} className="!drop-shadow-none" /></span>
      {mmss(secs)}
    </span>
  );
}
