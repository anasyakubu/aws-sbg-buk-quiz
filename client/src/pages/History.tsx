import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Presentation, Users } from 'lucide-react';
import { api } from '../lib/api';
import { EmptyState, SkeletonRows, ordinal } from '../components/ui';
import { Trophy } from '../components/art';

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

  const MEDAL = ['bg-sun', 'bg-[#D6DCE8]', 'bg-[#F0A26B]'];

  return (
    <main className="dots min-h-[calc(100dvh-72px)]">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="flex items-end justify-between gap-4">
          <h1 className="font-display text-4xl font-extrabold">Game history</h1>
          <Trophy size={64} className="-rotate-6" />
        </div>

        <div role="tablist" aria-label="History type" className="mt-6 inline-flex rounded-2xl border-2 border-line bg-surface p-1 shadow-pop-sm">
          {(['played', 'hosted'] as const).map(t => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`rounded-xl px-4 py-2 text-[15px] font-bold transition ${tab === t ? 'bg-grape text-white' : 'text-muted hover:text-text'}`}>
              {t === 'played' ? 'Games I played' : 'Games I hosted'}
            </button>
          ))}
        </div>

        <div className="mt-6" role="tabpanel">
          {tab === 'played' ? (
            played === null ? <SkeletonRows /> : played.length === 0 ? (
              <EmptyState mood="sleep" title="No games played yet" hint="Join a live game while signed in and your results will show up here." />
            ) : (
              <ul className="space-y-3">
                {played.map(g => (
                  <li key={g.id} className="card flex items-center gap-4 p-4 sm:p-5">
                    <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink font-display text-lg font-extrabold text-ink ${MEDAL[g.rank - 1] ?? 'bg-lilac'}`}>
                      {ordinal(g.rank)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-lg font-extrabold">{g.quizTitle}</p>
                      <p className="text-[14px] text-muted">{fmt(g.date)}, {ordinal(g.rank)} of {g.totalPlayers}, {g.accuracy}% correct</p>
                    </div>
                    <span className="text-right">
                      <span className="block font-display text-xl font-extrabold tabular-nums">{g.score.toLocaleString()}</span>
                      <span className="text-[12px] font-semibold text-muted">points</span>
                    </span>
                  </li>
                ))}
              </ul>
            )
          ) : (
            hosted === null ? <SkeletonRows /> : hosted.length === 0 ? (
              <EmptyState mood="sleep" title="No games hosted yet" hint="Host a quiz from your dashboard and its results will appear here." />
            ) : (
              <ul className="space-y-3">
                {hosted.map(g => {
                  const winner = g.players.find(p => p.rank === 1);
                  return (
                    <li key={g._id} className="card flex items-center gap-4 p-4 sm:p-5">
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-[#3DD6C4] text-ink">
                        <Presentation className="h-6 w-6" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-lg font-extrabold">{g.quizTitle}</p>
                        <p className="text-[14px] text-muted">
                          {fmt(g.endedAt)}, PIN {g.pin}{winner && <>, won by <strong className="text-text">{winner.name}</strong></>}
                        </p>
                      </div>
                      <span className="pill shrink-0"><Users className="h-4 w-4" aria-hidden />{g.players.length}</span>
                    </li>
                  );
                })}
              </ul>
            )
          )}
        </div>
      </div>
    </main>
  );
}
