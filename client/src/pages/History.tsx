import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Users } from 'lucide-react';
import { api } from '../lib/api';
import { EmptyState, SkeletonRows, ordinal } from '../components/ui';
import { Img3D } from '../components/three';

interface Played { id: string; quizTitle: string; date: string; score: number; rank: number; totalPlayers: number; accuracy: number; }
interface Hosted { _id: string; quizTitle: string; pin: string; endedAt: string; players: { name: string; score: number; rank: number }[]; }

export default function History() {
  const [tab, setTab] = useState<'played' | 'hosted'>('played');
  const [played, setPlayed] = useState<Played[] | null>(null);
  const [hosted, setHosted] = useState<Hosted[] | null>(null);

  useEffect(() => {
    api<{ history: Played[] }>('/results/history').then(r => setPlayed(r.history)).catch(e => { toast.error(e.message); setPlayed([]); });
    api<{ results: Hosted[] }>('/results/hosted').then(r => setHosted(r.results)).catch(() => setHosted([]));
  }, []);

  const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  const medal = (rank: number) => rank === 1 ? 'medal1' : rank === 2 ? 'medal2' : rank === 3 ? 'medal3' : null;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[32px] font-bold">Game history</h1>
        <Img3D name="trophy" size={72} className="rotate-6" />
      </div>

      <div role="tablist" aria-label="History type" className="mt-4 inline-flex rounded-full bg-line/60 p-1">
        {(['played', 'hosted'] as const).map(t => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-[14px] font-semibold transition ${tab === t ? 'bg-violet text-white shadow-soft' : 'text-muted hover:text-text'}`}>
            {t === 'played' ? 'Games I played' : 'Games I hosted'}
          </button>
        ))}
      </div>

      <div className="mt-6" role="tabpanel">
        {tab === 'played' ? (
          played === null ? <SkeletonRows /> : played.length === 0 ? (
            <EmptyState art="sleeping" title="No games played yet" hint="Join a live game while signed in and your results will show up here." />
          ) : (
            <ul className="space-y-3">
              {played.map(g => {
                const m = medal(g.rank);
                return (
                  <li key={g.id} className="flex items-center gap-4 rounded-[22px] bg-surface p-4 shadow-soft">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-violet-pale text-[15px] font-bold text-royal dark:bg-violet/20 dark:text-white">
                      {m ? <Img3D name={m} size={44} className="!drop-shadow-none" alt={`${ordinal(g.rank)} place`} /> : ordinal(g.rank)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-semibold">{g.quizTitle}</p>
                      <p className="text-[13px] text-muted">{fmt(g.date)}, {ordinal(g.rank)} of {g.totalPlayers}, {g.accuracy}% correct</p>
                    </div>
                    <span className="text-right">
                      <span className="block text-[18px] font-bold tabular-nums">{g.score.toLocaleString()}</span>
                      <span className="text-[12px] text-muted">points</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )
        ) : (
          hosted === null ? <SkeletonRows /> : hosted.length === 0 ? (
            <EmptyState art="megaphone" title="No games hosted yet" hint="Host a quiz from My quizzes and its results will appear here." />
          ) : (
            <ul className="space-y-3">
              {hosted.map(g => {
                const winner = g.players.find(p => p.rank === 1);
                return (
                  <li key={g._id} className="flex items-center gap-4 rounded-[22px] bg-surface p-4 shadow-soft">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-pale dark:bg-blue/20"><Img3D name="megaphone" size={40} className="!drop-shadow-none" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-semibold">{g.quizTitle}</p>
                      <p className="text-[13px] text-muted">{fmt(g.endedAt)}, PIN {g.pin}{winner && <>, won by <strong className="font-semibold text-text">{winner.name}</strong></>}</p>
                    </div>
                    <span className="chip shrink-0"><Users className="h-4 w-4" aria-hidden />{g.players.length}</span>
                  </li>
                );
              })}
            </ul>
          )
        )}
      </div>
    </main>
  );
}
