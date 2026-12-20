import { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';

/** White question card with two lighter cards stacked underneath, as in the quiz reference. */
export function StackCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative pb-6 ${className}`}>
      <div className="absolute inset-x-10 bottom-0 h-16 rounded-[28px] bg-[#B48CFF]/70" aria-hidden />
      <div className="absolute inset-x-5 bottom-3 h-16 rounded-[28px] bg-[#C9AEFF]" aria-hidden />
      <div className="relative rounded-[28px] bg-white p-5 text-ink shadow-lift sm:p-7">{children}</div>
    </div>
  );
}

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dim';

const STYLES: Record<OptionState, string> = {
  idle: 'border-[#ECE8F3] bg-white hover:border-violet/50',
  selected: 'border-violet bg-violet-pale',
  correct: 'border-go-line bg-go-pale',
  wrong: 'border-bad-line bg-bad-pale',
  dim: 'border-[#ECE8F3] bg-white opacity-55',
};

interface OptionProps {
  text: string;
  index: number;
  state?: OptionState;
  onClick?: () => void;
  disabled?: boolean;
  multi?: boolean;
  big?: boolean;
  label?: string;
}

/** One answer row: text on the left, a status circle on the right. */
export function OptionRow({ text, index, state = 'idle', onClick, disabled, multi, big = false, label }: OptionProps) {
  const reduce = useReducedMotion();
  const Tag = onClick ? motion.button : motion.div;
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} disabled={onClick ? disabled : undefined}
      aria-pressed={onClick && multi ? state === 'selected' : undefined}
      aria-label={label}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={state === 'wrong' && !reduce ? { opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] } : { opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30, delay: state === 'idle' ? index * 0.05 : 0 }}
      whileTap={onClick && !disabled ? { scale: 0.98 } : undefined}
      className={`flex w-full items-center gap-3 rounded-[22px] border-2 text-left font-semibold text-ink transition-colors
        focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-violet
        ${big ? 'min-h-[84px] px-6 text-[22px]' : 'min-h-[68px] px-5 text-[16px]'} ${STYLES[state]}`}>
      <span className="flex-1">{text}</span>
      {state === 'correct' && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-go text-white" aria-label="correct"><Check className="h-5 w-5" strokeWidth={3.5} /></span>}
      {state === 'wrong' && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bad text-white" aria-label="your answer, incorrect"><X className="h-5 w-5" strokeWidth={3.5} /></span>}
      {state === 'selected' && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-violet text-white" aria-hidden><Check className="h-5 w-5" strokeWidth={3.5} /></span>}
      {multi && state === 'idle' && <span className="h-8 w-8 shrink-0 rounded-full border-2 border-[#DCD6E8]" aria-hidden />}
    </Tag>
  );
}

/** Green progress bar on a dark track. */
export function Progress({ value, total }: { value: number; total: number }) {
  return (
    <div className="h-3 overflow-hidden rounded-full bg-royal-night/70" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={value} aria-label="Quiz progress">
      <motion.div className="h-full rounded-full bg-[#46C38A]" initial={false} animate={{ width: `${(value / total) * 100}%` }} />
    </div>
  );
}

export const pad2 = (n: number) => String(n).padStart(2, '0');
