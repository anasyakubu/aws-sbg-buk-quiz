import { motion, AnimatePresence } from 'framer-motion';
import { Flame } from 'lucide-react';
import type { LeaderboardEntry } from '../lib/types';
import { Avatar } from './art';

const MEDALS = ['#FFC233', '#D6DCE8', '#F0A26B'];

interface Props {
  entries: (Pick<LeaderboardEntry, 'rank' | 'playerId' | 'name' | 'score'> & Partial<LeaderboardEntry>)[];
  highlightId?: string;
  dark?: boolean;
}

export function LeaderboardList({ entries, highlightId, dark = false }: Props) {
  if (!entries.length) return <p className={`py-6 text-center text-sm ${dark ? 'text-white/70' : 'text-muted'}`}>No scores yet.</p>;
  return (
    <ol className="space-y-2">
      <AnimatePresence initial={false}>
        {entries.map(e => {
          const me = e.playerId === highlightId;
          return (
            <motion.li key={e.playerId} layout
              initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={`flex items-center gap-3 rounded-2xl border-2 border-ink px-3 py-2 text-ink ${me ? 'bg-sun shadow-pop-ink' : 'bg-white'}`}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-sm font-extrabold"
                style={{ background: MEDALS[e.rank - 1] ?? '#F3EEFF' }}>{e.rank}</span>
              <Avatar name={e.name} size={32} />
              <span className="min-w-0 flex-1 truncate font-bold">{e.name}{me && <span className="font-semibold"> (you)</span>}</span>
              {(e.streak ?? 0) >= 2 && (
                <span className="flex items-center gap-0.5 rounded-full bg-[#FF8A5B] px-2 py-0.5 text-[12px] font-extrabold" title={`${e.streak} correct in a row`}>
                  <Flame className="h-3.5 w-3.5" aria-hidden />{e.streak}
                </span>
              )}
              <span className="font-display text-lg font-extrabold tabular-nums">{e.score.toLocaleString()}</span>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ol>
  );
}
