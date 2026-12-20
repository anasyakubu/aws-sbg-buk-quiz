import { ReactNode, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { Art, Img3D } from './three';

export const Spinner = ({ className = 'h-5 w-5' }: { className?: string }) => (
  <Loader2 className={`${className} animate-spin`} aria-label="Loading" />
);

export function LoadingScreen({ label = 'Loading…', art = 'hourglass' }: { label?: string; art?: Art }) {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status">
      <div className="flex flex-col items-center gap-4">
        <Img3D name={art} size={88} float />
        <p className="text-[16px] font-semibold">{label}</p>
      </div>
    </div>
  );
}

export function EmptyState({ title, hint, action, art = 'thinking' }: { title: string; hint: string; action?: ReactNode; art?: Art }) {
  return (
    <div className="card flex flex-col items-center gap-4 px-6 py-14 text-center">
      <Img3D name={art} size={104} />
      <div>
        <p className="text-xl font-bold">{title}</p>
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
      {error && <p role="alert" className="mt-1 text-[13px] font-semibold text-bad">{error}</p>}
    </div>
  );
}

export function Alert({ children, tone = 'error', className = '' }: { children: ReactNode; tone?: 'error' | 'info'; className?: string }) {
  return (
    <p role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-2xl px-4 py-3 text-[14px] font-medium ${tone === 'error' ? 'bg-bad-pale text-[#9F1D1D]' : 'bg-violet-pale text-royal'} ${className}`}>
      {children}
    </p>
  );
}

const CONFETTI = ['#FFD43B', '#3FBF55', '#8B45FF', '#3D5AFE', '#FF6B9A', '#FF8A3D', '#ffffff'];

/** One-shot confetti burst for wins. Skipped when the user prefers reduced motion. */
export function Confetti({ pieces = 70 }: { pieces?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(() => Array.from({ length: pieces }, (_, i) => ({
    id: i, x: Math.random() * 100, drift: (Math.random() - 0.5) * 260, delay: Math.random() * 0.4,
    dur: 2.4 + Math.random() * 1.6, rot: Math.random() * 720 - 360, w: 6 + Math.random() * 7,
    round: Math.random() > 0.6, color: CONFETTI[i % CONFETTI.length],
  })), [pieces]);
  if (reduce) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {bits.map(b => (
        <motion.span key={b.id} initial={{ y: -30, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', x: b.drift, rotate: b.rot, opacity: [1, 1, 0.7] }}
          transition={{ duration: b.dur, delay: b.delay, ease: [0.2, 0.6, 0.4, 1] }}
          className="absolute top-0"
          style={{ left: `${b.x}%`, width: b.w, height: b.round ? b.w : b.w * 1.7, background: b.color, borderRadius: b.round ? 999 : 2 }} />
      ))}
    </div>
  );
}

/** 1 → "1st", 22 → "22nd". */
export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
