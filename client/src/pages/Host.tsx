import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Play, SkipForward, Pause, Square, ArrowRight, Copy, X, Check, Timer } from 'lucide-react';
import { createLiveGame, liveState, hostLive } from '../lib/live';
import type { LeaderboardEntry, PublicQuestion } from '../lib/types';
import { Confetti, LoadingScreen, Spinner } from '../components/ui';
import { Logo } from '../components/Logo';
import { Countdown } from '../components/Countdown';
import { LeaderboardList } from '../components/Leaderboard';
import { AnswerGlyph, Avatar, Coin, Nimbus, Planet, Sticker, Trophy, answerStyle } from '../components/art';

type Phase = 'creating' | 'lobby' | 'question' | 'reveal' | 'paused' | 'over';
interface LobbyPlayer { playerId: string; name: string; connected: boolean; }

export default function Host() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('creating');
  const [pin, setPin] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [players, setPlayers] = useState<LobbyPlayer[]>([]);
  const [question, setQuestion] = useState<PublicQuestion | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [skew, setSkew] = useState(0);
  const [answered, setAnswered] = useState({ answered: 0, total: 0 });
  const [reveal, setReveal] = useState<{ correctIndexes: number[]; explanation?: string; isLast: boolean; stats: any } | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [finale, setFinale] = useState<any>(null);
  const pinRef = useRef('');
  const [connectionError, setConnectionError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const reduce = useReducedMotion();

  const refresh = async (gamePin: string) => {
    const res = await liveState<any>(gamePin);
    if (!res?.state) throw new Error('Invalid live game response.');
    setPin(gamePin);
    setQuizTitle(res.state.quizTitle);
    setPlayers(res.state.players || []);
    setLeaderboard(res.leaderboard || []);
    setAnswered(res.answered || { answered: 0, total: 0 });
    if (res.activeQuestion) {
      setQuestion(res.activeQuestion.question);
      setDeadline(res.activeQuestion.deadline);
      setSkew(res.activeQuestion.serverNow - Date.now());
    }
    setReveal(res.reveal || null);
    if (res.finale) setFinale(res.finale);
    setPhase(res.state.status === 'ended' ? 'over' : res.state.status);
  };

  useEffect(() => {
    let disposed = false;
    let busy = false;
    let errors = 0;
    const storageKey = `hosting:${quizId}`;
    const initialize = async () => {
      try {
        let existingPin = pinRef.current || sessionStorage.getItem(storageKey) || '';
        if (existingPin) {
          try { await liveState(existingPin); }
          catch (err) {
            // Expired games are replaced; temporary API errors must not create duplicate rooms.
            if (err instanceof Error && /not found or expired/i.test(err.message)) {
              sessionStorage.removeItem(storageKey);
              sessionStorage.removeItem(`host-session:${quizId}`);
              existingPin = '';
            } else throw err;
          }
        }
        if (!existingPin) {
          const created = await createLiveGame(quizId!);
          existingPin = created.pin;
          sessionStorage.setItem(storageKey, existingPin);
        }
        if (disposed) return;
        pinRef.current = existingPin;
        await refresh(existingPin);
        setConnectionError('');
      } catch (err) {
        if (!disposed) setConnectionError(err instanceof Error ? err.message : 'Unable to reach the live API.');
      }
    };
    void initialize();
    const timer = window.setInterval(async () => {
      if (!pinRef.current || busy || disposed) return;
      busy = true;
      try { await refresh(pinRef.current); errors = 0; if (!disposed) setConnectionError(''); }
      catch (err) {
        if (++errors >= 3 && !disposed) setConnectionError(err instanceof Error ? err.message : 'Live API connection lost.');
      } finally { busy = false; }
    }, 1400);
    return () => { disposed = true; window.clearInterval(timer); };
  }, [quizId]); // live updates are read from MongoDB, not socket events

  // One command at a time: double clicks used to fire "already advanced" errors.
  const cmd = async (command: string) => {
    if (busy || !pin) return;
    setBusy(command);
    try {
      await hostLive(pin, command);
      await refresh(pin);
    } catch (err) { toast.error(err instanceof Error ? err.message : 'That did not work. Try again.'); }
    finally { setBusy(null); setConfirmEnd(false); }
  };
  const kick = async (playerId: string) => {
    try { await hostLive(pin, 'kick', { playerId }); await refresh(pin); }
    catch (err) { toast.error(err instanceof Error ? err.message : 'Could not remove that player.'); }
  };
  const joinUrl = `${location.origin}/join?pin=${pin}`;
  const copy = () => navigator.clipboard.writeText(joinUrl).then(() => toast.success('Invite link copied')).catch(() => toast.error('Could not copy the link.'));
  const prettyPin = pin.length === 6 ? `${pin.slice(0, 3)} ${pin.slice(3)}` : pin;
  const hostAgain = () => {
    sessionStorage.removeItem(`hosting:${quizId}`);
    sessionStorage.removeItem(`host-session:${quizId}`);
    window.location.reload();
  };

  if (phase === 'creating') return connectionError ? (
    <main className="game-bg flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
      <Nimbus mood="sad" size={180} />
      <h1 className="font-display text-3xl font-extrabold">Can't start the live game</h1>
      <p role="alert" className="max-w-md text-white/80">{connectionError} Check that VITE_API_URL points to your API and that MongoDB is set up.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button className="btn-primary !border-ink !shadow-pop-ink" onClick={() => window.location.reload()}>Try again</button>
        <button className="btn-ghost !border-ink !bg-white !text-ink !shadow-pop-ink" onClick={() => navigate('/dashboard')}>Back to my quizzes</button>
      </div>
    </main>
  ) : <main className="game-bg min-h-dvh"><LoadingScreen dark label="Opening the game room…" /></main>;

  const tile = (opt: string, i: number, state: 'plain' | 'correct' | 'dim' = 'plain') => {
    const st = answerStyle(i);
    return (
      <motion.div key={i} layout
        initial={reduce ? false : { scale: 0.7, opacity: 0 }}
        animate={{ scale: state === 'correct' ? 1.02 : 1, opacity: state === 'dim' ? 0.35 : 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20, delay: state === 'plain' ? i * 0.07 : 0 }}
        className={`relative flex min-h-[86px] items-center gap-4 rounded-[24px] border-[3px] border-ink px-5 py-4 font-display text-xl font-extrabold leading-tight shadow-pop-ink sm:text-2xl ${st.bg} ${st.text}`}>
        <AnswerGlyph index={i} size={40} />
        <span className="flex-1">{opt}</span>
        {state === 'correct' && (
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-mint text-ink" aria-label="Correct answer">
            <Check className="h-6 w-6" strokeWidth={4} />
          </span>
        )}
      </motion.div>
    );
  };

  return (
    <main className="game-bg safe-bottom relative min-h-dvh overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Logo light />
          <div className="flex flex-wrap items-center gap-2">
            {phase !== 'lobby' && <span className="rounded-full border-2 border-ink bg-white px-3 py-1.5 font-display font-extrabold tabular-nums text-ink">PIN {prettyPin}</span>}
            {phase !== 'over' && (confirmEnd ? (
              <>
                <button onClick={() => cmd('end')} disabled={Boolean(busy)} className="btn btn-sm !border-ink !bg-coral !text-white">End now</button>
                <button onClick={() => setConfirmEnd(false)} className="btn btn-sm !border-ink !bg-white !text-ink">Keep playing</button>
              </>
            ) : (
              <button onClick={() => setConfirmEnd(true)} className="btn btn-sm !border-ink !bg-white !text-coral"><Square className="h-3.5 w-3.5" aria-hidden /> End game</button>
            ))}
          </div>
        </header>

        {/* ---------------- Lobby ---------------- */}
        {phase === 'lobby' && (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <section className="relative flex flex-col items-center rounded-[32px] border-[3px] border-ink bg-white p-6 text-center text-ink shadow-pop-lg sm:p-8">
              <Sticker shape="star" size={46} className="absolute -left-4 -top-5 rotate-12" />
              <Coin size={46} className="absolute -right-4 top-24 animate-float" />
              <p className="font-display text-xl font-bold text-muted">{quizTitle}</p>
              <p className="mt-4 text-[17px] font-semibold">Go to <strong className="break-all">{location.host}/join</strong> and enter</p>
              <p className="mt-2 rounded-[24px] border-[3px] border-ink bg-sun px-6 py-2 font-display text-6xl font-extrabold tabular-nums tracking-[0.06em] shadow-pop-ink sm:text-8xl"
                aria-label={`Game PIN ${pin.split('').join(' ')}`}>{prettyPin}</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
                <div className="rounded-2xl border-[3px] border-ink bg-white p-3 shadow-pop-ink">
                  <QRCode value={joinUrl} size={150} aria-label="QR code to join the game" />
                </div>
                <div className="flex flex-col items-center gap-3 sm:items-start">
                  <p className="max-w-[12rem] text-[15px] font-semibold text-muted sm:text-left">Or scan the code with a phone camera.</p>
                  <button onClick={copy} className="btn btn-sm !border-ink !bg-lilac !text-ink"><Copy className="h-4 w-4" aria-hidden /> Copy invite link</button>
                </div>
              </div>
              <button onClick={() => cmd('start')} className="btn-primary mt-7 w-full max-w-sm !border-ink !text-xl !shadow-pop-ink" disabled={players.length === 0 || Boolean(busy)}>
                {busy === 'start' ? <Spinner /> : <><Play className="h-5 w-5" aria-hidden /> Start the game</>}
              </button>
              {players.length === 0 && <p className="mt-2 text-[14px] font-semibold text-muted">You can start once someone joins.</p>}
            </section>

            <section className="flex min-h-[320px] flex-col rounded-[32px] border-[3px] border-ink bg-white/10 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-extrabold">Players</h2>
                <span className="rounded-full border-2 border-ink bg-white px-3 py-1 font-display text-lg font-extrabold tabular-nums text-ink">{players.length}</span>
              </div>
              {players.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <div className="animate-float"><Nimbus mood="sleep" size={150} /></div>
                  <p className="mt-3 font-display text-xl font-bold">Waiting for players to join…</p>
                </div>
              ) : (
                <ul className="mt-5 flex flex-wrap content-start gap-3">
                  <AnimatePresence>
                    {players.map(p => (
                      <motion.li key={p.playerId} layout
                        initial={reduce ? false : { scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                        className={`group flex items-center gap-2 rounded-full border-[3px] border-ink bg-white py-1 pl-1 pr-2 text-ink shadow-pop-ink ${p.connected ? '' : 'opacity-50'}`}>
                        <Avatar name={p.name} size={34} />
                        <span className="font-display text-[17px] font-extrabold">{p.name}</span>
                        <button onClick={() => kick(p.playerId)} className="grid h-7 w-7 place-items-center rounded-full text-ink/40 transition hover:bg-coral hover:text-white focus-visible:bg-coral focus-visible:text-white"
                          aria-label={`Remove ${p.name}`}><X className="h-4 w-4" /></button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </section>
          </div>
        )}

        {/* ---------------- Question / paused ---------------- */}
        {(phase === 'question' || phase === 'paused') && question && (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-display text-2xl font-extrabold">Question {question.index + 1} of {question.total}</span>
              <div className="flex flex-wrap gap-2">
                {phase === 'question'
                  ? <><button onClick={() => cmd('pause')} disabled={Boolean(busy)} className="btn btn-sm !border-ink !bg-white !text-ink"><Pause className="h-4 w-4" aria-hidden /> Pause</button>
                      <button onClick={() => cmd('skip')} disabled={Boolean(busy)} className="btn-primary btn-sm !border-ink"><SkipForward className="h-4 w-4" aria-hidden /> Reveal now</button></>
                  : <button onClick={() => cmd('resume')} disabled={Boolean(busy)} className="btn-primary btn-sm !border-ink"><Play className="h-4 w-4" aria-hidden /> Resume</button>}
              </div>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-ink/40" aria-hidden>
              <div className="h-full rounded-full bg-mint transition-[width] duration-500" style={{ width: `${((question.index + 1) / question.total) * 100}%` }} />
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={question.index} initial={reduce ? false : { y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
                className="mt-6 rounded-[30px] border-[3px] border-ink bg-white p-6 text-center text-ink shadow-pop-lg sm:p-9">
                <h1 className="text-balance font-display text-3xl font-extrabold leading-tight sm:text-5xl">{question.text}</h1>
                {question.imageUrl && <img src={question.imageUrl} alt="Picture for this question" className="mx-auto mt-5 max-h-72 rounded-2xl border-[3px] border-ink object-contain" />}
                {question.code && <pre className="mx-auto mt-5 max-w-3xl overflow-x-auto rounded-2xl border-[3px] border-ink bg-ink p-5 text-left font-mono text-base text-lilac"><code>{question.code}</code></pre>}
              </motion.div>
            </AnimatePresence>

            <div className="my-6 flex items-center justify-between gap-4">
              {phase === 'question'
                ? <Countdown deadline={deadline} skew={skew} timeLimit={question.timeLimit} variant="ring" />
                : <div className="flex items-center gap-3"><Nimbus mood="sleep" size={110} /><p className="font-display text-2xl font-extrabold">Paused</p></div>}
              <div className="hidden sm:block"><Nimbus mood="think" size={130} /></div>
              <div className="grid h-28 min-w-28 place-items-center rounded-[24px] border-[3px] border-ink bg-white px-4 text-ink shadow-pop-ink" aria-live="polite">
                <span className="font-display text-4xl font-extrabold tabular-nums leading-none">{answered.answered}<span className="text-2xl text-muted">/{players.length}</span></span>
                <span className="-mt-3 text-[14px] font-bold">answered</span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">{question.options.map((o, i) => tile(o, i))}</div>
          </section>
        )}

        {/* ---------------- Reveal ---------------- */}
        {phase === 'reveal' && question && reveal && (
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <section>
              <span className="font-display text-2xl font-extrabold">Question {question.index + 1} of {question.total}</span>
              <div className="mt-4 rounded-[30px] border-[3px] border-ink bg-white p-6 text-ink shadow-pop-lg sm:p-8">
                <h1 className="text-balance font-display text-2xl font-extrabold leading-tight sm:text-4xl">{question.text}</h1>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {question.options.map((o, i) => tile(o, i, reveal.correctIndexes.includes(i) ? 'correct' : 'dim'))}
              </div>
              {reveal.explanation && (
                <div className="mt-6 flex items-start gap-4 rounded-[24px] border-[3px] border-ink bg-lilac p-5 text-ink">
                  <Nimbus mood="cool" size={90} className="shrink-0" />
                  <p className="text-[17px] font-medium leading-relaxed">{reveal.explanation}</p>
                </div>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-white/15 px-4 py-2 font-bold"><Check className="mr-1 inline h-4 w-4" aria-hidden />{reveal.stats.correct} of {reveal.stats.answered} got it right</span>
                <span className="rounded-full bg-white/15 px-4 py-2 font-bold"><Timer className="mr-1 inline h-4 w-4" aria-hidden />Average {(reveal.stats.avgMs / 1000).toFixed(1)} s</span>
              </div>
              <button onClick={() => cmd('next')} disabled={Boolean(busy)} className="btn-primary mt-6 w-full !border-ink !text-xl !shadow-pop-ink sm:w-auto">
                {busy === 'next' ? <Spinner /> : <>{reveal.isLast ? 'Show final results' : 'Next question'} <ArrowRight className="h-5 w-5" aria-hidden /></>}
              </button>
            </section>
            <section className="rounded-[30px] border-[3px] border-ink bg-white/10 p-5">
              <h2 className="mb-4 font-display text-2xl font-extrabold">Leaderboard</h2>
              <LeaderboardList entries={leaderboard} dark />
            </section>
          </div>
        )}

        {/* ---------------- Final results ---------------- */}
        {phase === 'over' && (finale ? (
          <section className="mx-auto max-w-3xl text-center">
            <Confetti pieces={110} />
            <Planet size={80} className="absolute left-6 top-28 hidden animate-float md:block" />
            <Sticker shape="star" size={50} className="absolute right-10 top-32 hidden rotate-12 md:block" />
            <p className="font-display text-xl font-bold text-white/80">{finale.quizTitle}</p>
            <h1 className="mt-1 font-display text-5xl font-extrabold sm:text-6xl">Final results</h1>

            <div className="mt-24 flex items-end justify-center gap-3 sm:gap-5">
              {[1, 0, 2].map(slot => {
                const p = finale.podium[slot];
                if (!p) return <div key={slot} className="w-24 sm:w-36" />;
                const heights = ['h-52', 'h-40', 'h-32'];
                const colors = ['bg-sun', 'bg-[#D6DCE8]', 'bg-[#F0A26B]'];
                return (
                  <motion.div key={p.playerId} className="flex w-24 flex-col items-center sm:w-36"
                    initial={reduce ? false : { y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 14, delay: 0.3 + (2 - slot) * 0.45 }}>
                    {slot === 0 && <Trophy size={64} className="-mb-1" />}
                    <Avatar name={p.name} size={slot === 0 ? 64 : 52} className="!border-[3px] shadow-pop-ink" />
                    <p className="mt-2 w-full truncate font-display text-lg font-extrabold">{p.name}</p>
                    <p className="font-bold tabular-nums text-white/80">{p.score.toLocaleString()}</p>
                    <div className={`mt-2 grid w-full place-items-center rounded-t-[22px] border-[3px] border-b-0 border-ink ${heights[slot]} ${colors[slot]} font-display text-5xl font-extrabold text-ink`}>
                      {p.rank}
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <div className="h-4 rounded-b-xl border-[3px] border-ink bg-ink" />

            {finale.leaderboard.length > 3 && (
              <div className="mt-8 text-left"><LeaderboardList entries={finale.leaderboard.slice(3)} dark /></div>
            )}
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button onClick={hostAgain} className="btn-primary !border-ink !shadow-pop-ink">Host this quiz again</button>
              <button onClick={() => navigate('/dashboard')} className="btn-ghost !border-ink !bg-white !text-ink !shadow-pop-ink">Back to my quizzes</button>
            </div>
          </section>
        ) : <LoadingScreen dark label="Adding up the scores…" />)}
      </div>
    </main>
  );
}
