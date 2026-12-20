import { ReactNode, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { Nimbus, Mood } from './art';

export const Spinner = ({ className = 'h-5 w-5' }: { className?: string }) => (
  <Loader2 className={`${className} animate-spin`} aria-label="Loading" />
);

/** Full-area loading state with the mascot bobbing. */
export function LoadingScreen({ label = 'Loading…', dark = false }: { label?: string; dark?: boolean }) {
  return (
    <div className={`grid min-h-[60vh] place-items-center ${dark ? 'text-white' : ''}`} role="status">
      <div className="flex flex-col items-center gap-3">
        <div className="animate-float"><Nimbus mood="sleep" size={120} /></div>
        <p className="font-display text-lg font-bold">{label}</p>
      </div>
    </div>
  );
}

export function EmptyState({ title, hint, action, mood = 'think' }: { title: string; hint: string; action?: ReactNode; mood?: Mood }) {
  return (
    <div className="card dots flex flex-col items-center gap-4 px-6 py-12 text-center">
      <Nimbus mood={mood} size={150} />
      <div>
        <p className="font-display text-xl font-extrabold">{title}</p>
        <p className="hint mx-auto mt-1 max-w-sm">{hint}</p>
      </div>
      {action}
    </div>
  );
}

export function SkeletonRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton h-24" />)}
    </div>
  );
}

export function Field({ label, htmlFor, children, error, hint }: { label: string; htmlFor?: string; children: ReactNode; error?: string; hint?: string }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && !error && <p className="hint mt-1 text-[13px]">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-[13px] font-bold text-coral">{error}</p>}
    </div>
  );
}

export function Alert({ children, tone = 'error', className = '' }: { children: ReactNode; tone?: 'error' | 'info'; className?: string }) {
  return (
    <p role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-2xl border-2 border-line px-4 py-3 text-sm font-semibold ${tone === 'error' ? 'bg-coral/15' : 'bg-sun/30'} ${className}`}>
      {children}
    </p>
  );
}

const CONFETTI_COLORS = ['#FFC233', '#3DD6C4', '#FF8A5B', '#8A4DFF', '#FF7A9A', '#1FBF84', '#ffffff'];

/** One-shot confetti burst. Rendered only on celebratory moments; skipped for reduced motion. */
export function Confetti({ pieces = 60 }: { pieces?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(() => Array.from({ length: pieces }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    drift: (Math.random() - 0.5) * 240,
    delay: Math.random() * 0.5,
    dur: 2.2 + Math.random() * 1.6,
    rot: Math.random() * 720 - 360,
    w: 7 + Math.random() * 8,
    round: Math.random() > 0.6,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  })), [pieces]);
  if (reduce) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {bits.map(b => (
        <motion.span key={b.id}
          initial={{ y: -40, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', x: b.drift, rotate: b.rot, opacity: [1, 1, 0.8] }}
          transition={{ duration: b.dur, delay: b.delay, ease: [0.2, 0.6, 0.4, 1] }}
          className="absolute top-0 border-[1.5px] border-ink"
          style={{ left: `${b.x}%`, width: b.w, height: b.round ? b.w : b.w * 1.6, background: b.color, borderRadius: b.round ? 999 : 3 }} />
      ))}
    </div>
  );
}

/** 1 → "1st", 22 → "22nd". */
export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
