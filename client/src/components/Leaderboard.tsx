import { motion, AnimatePresence } from 'framer-motion';
import type { LeaderboardEntry } from '../lib/types';
import { Avatar, Img3D } from './three';

type Entry = Pick<LeaderboardEntry, 'rank' | 'playerId' | 'name' | 'score'> & Partial<LeaderboardEntry>;

/** Ranked rows: avatar, name with points underneath, rank bubble on the right. */
export function LeaderboardList({ entries, highlightId, onDark = false }: { entries: Entry[]; highlightId?: string; onDark?: boolean }) {
  if (!entries.length) return <p className={`py-6 text-center text-[14px] ${onDark ? 'text-white/70' : 'text-muted'}`}>No scores yet.</p>;
  return (
    <ol className="space-y-2.5">
      <AnimatePresence initial={false}>
        {entries.map(e => {
          const me = e.playerId === highlightId;
          return (
            <motion.li key={e.playerId} layout
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className={`flex items-center gap-3 rounded-[20px] px-3 py-2.5 ${me ? 'bg-violet text-white' : onDark ? 'bg-white/10 text-white' : 'bg-surface shadow-soft'}`}>
              <Avatar name={e.name} size={42} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{e.name}{me && ' (you)'}</span>
                <span className={`block text-[13px] ${me || onDark ? 'text-white/70' : 'text-muted'}`}>{e.score.toLocaleString()} points</span>
              </span>
              {(e.streak ?? 0) >= 2 && (
                <span className="flex items-center gap-0.5 text-[13px] font-bold" title={`${e.streak} correct in a row`}>
                  <Img3D name="fire" size={20} className="!drop-shadow-none" />{e.streak}
                </span>
              )}
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-[13px] font-bold ${me ? 'border-white/60' : onDark ? 'border-white/30' : 'border-line'}`}>{e.rank}</span>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ol>
  );
}

/** Top three, with the winner raised in the middle (leaderboard reference). */
export function Podium({ entries, onDark = true }: { entries: Entry[]; onDark?: boolean }) {
  const slots = [entries[1], entries[0], entries[2]];
  const medal = ['medal2', 'medal1', 'medal3'] as const;
  return (
    <div className="flex items-end justify-center gap-4 sm:gap-10">
      {slots.map((p, i) => {
        if (!p) return <div key={i} className="w-24" />;
        const winner = i === 1;
        return (
          <motion.div key={p.playerId} className="flex w-24 flex-col items-center text-center sm:w-32"
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 150, damping: 15, delay: winner ? 0.9 : i === 0 ? 0.5 : 0.2 }}>
            {winner && <Img3D name="crown" size={56} className="-mb-3 rotate-[-8deg]" />}
            <Avatar name={p.name} size={winner ? 120 : 88} ring={winner ? '#FF6B9A' : onDark ? 'rgba(255,255,255,0.25)' : '#E9E5F3'} />
            <Img3D name={medal[i]} size={winner ? 48 : 40} className="-mt-5" />
            <p className={`mt-1 w-full truncate rounded-full px-2 py-1 text-[14px] font-semibold ${onDark ? 'bg-white/15' : 'bg-line'}`}>{p.name}</p>
            <p className="mt-1.5 text-[22px] font-bold tabular-nums">{p.score.toLocaleString()}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
