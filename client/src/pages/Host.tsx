import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Play, SkipForward, Pause, ArrowRight, Copy, X, Check, Timer } from 'lucide-react';
import { createLiveGame, liveState, hostLive } from '../lib/live';
import type { LeaderboardEntry, PublicQuestion } from '../lib/types';
import { Confetti, LoadingScreen, Spinner } from '../components/ui';
import { Logo } from '../components/Logo';
import { Countdown } from '../components/Countdown';
import { LeaderboardList, Podium } from '../components/Leaderboard';
import { Avatar, Img3D } from '../components/three';
import { OptionRow, Progress, StackCard, pad2 } from '../components/game';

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
    <main className="quiz-bg flex min-h-dvh flex-col items-center justify-center px-5">
      <div className="w-full max-w-md">
        <StackCard>
          <div className="flex flex-col items-center py-4 text-center">
            <Img3D name="satellite" size={110} />
            <h1 className="mt-4 text-[24px] font-bold">Can't start the live game</h1>
            <p role="alert" className="mt-2 text-[14px] text-[#8A869A]">{connectionError} Check that VITE_API_URL points to your API and that MongoDB is set up.</p>
          </div>
        </StackCard>
        <div className="mt-8 grid gap-3">
          <button className="btn-go w-full" onClick={() => window.location.reload()}>Try again</button>
          <button className="btn-light w-full" onClick={() => navigate('/dashboard')}>Back to my quizzes</button>
        </div>
      </div>
    </main>
  ) : <main className="quiz-bg min-h-dvh"><LoadingScreen label="Opening the game room…" art="rocket" /></main>;

  const endControls = phase !== 'over' && (confirmEnd ? (
    <span className="flex items-center gap-2">
      <button onClick={() => cmd('end')} disabled={Boolean(busy)} className="btn btn-sm bg-bad text-white">End now</button>
      <button onClick={() => setConfirmEnd(false)} className="btn-light btn-sm">Keep playing</button>
    </span>
  ) : (
    <button onClick={() => setConfirmEnd(true)} className="btn btn-sm bg-white/10 text-white hover:bg-white/20">End game</button>
  ));

  return (
    <main className={`${phase === 'over' ? 'bg-[#121117]' : 'quiz-bg'} safe-bottom relative min-h-dvh overflow-hidden text-white`}>
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Logo light />
          {(phase === 'question' || phase === 'paused' || phase === 'reveal') && question && (
            <span className="order-last w-full text-center text-[22px] font-bold sm:order-none sm:w-auto">{pad2(question.index + 1)} of {pad2(question.total)}</span>
          )}
          <div className="flex items-center gap-2">
            {phase !== 'lobby' && <span className="rounded-full bg-white/15 px-4 py-2 text-[14px] font-semibold tabular-nums">PIN {prettyPin}</span>}
            {endControls}
          </div>
        </header>

        {/* ---------------- Lobby ---------------- */}
        {phase === 'lobby' && (
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <StackCard>
              <div className="flex flex-col items-center text-center">
                <p className="text-[15px] text-[#A9A5B8]">{quizTitle}</p>
                <p className="mt-2 text-[17px] font-medium">Go to <strong className="break-all font-bold">{location.host}/join</strong></p>
                <p className="mt-1 text-[15px] text-[#8A869A]">and enter this PIN</p>
                <p className="mt-3 text-[64px] font-bold leading-none tracking-[0.08em] text-royal tabular-nums sm:text-[88px]"
                  aria-label={`Game PIN ${pin.split('').join(' ')}`}>{prettyPin}</p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
                  <div className="rounded-[22px] border-2 border-[#ECE8F3] p-3"><QRCode value={joinUrl} size={140} aria-label="QR code to join the game" /></div>
                  <div className="flex flex-col items-center gap-3 sm:items-start">
                    <p className="max-w-[11rem] text-[14px] text-[#8A869A] sm:text-left">Or scan the code with a phone camera.</p>
                    <button onClick={copy} className="btn btn-sm bg-violet-pale text-royal hover:bg-[#E6DAFF]"><Copy className="h-4 w-4" aria-hidden /> Copy invite link</button>
                  </div>
                </div>
              </div>
            </StackCard>

            <section className="flex min-h-[380px] flex-col rounded-[28px] bg-white/10 p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-[22px] font-bold">Players</h2>
                <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[15px] font-bold text-royal tabular-nums">
                  <Img3D name="controller" size={22} className="!drop-shadow-none" />{players.length}
                </span>
              </div>
              {players.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <Img3D name="hourglass" size={96} float />
                  <p className="mt-4 text-[18px] font-semibold">Waiting for players to join…</p>
                </div>
              ) : (
                <ul className="mt-6 grid grid-cols-3 content-start gap-x-3 gap-y-5 sm:grid-cols-4">
                  <AnimatePresence>
                    {players.map(p => (
                      <motion.li key={p.playerId} layout
                        initial={reduce ? false : { scale: 0, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 16 }}
                        className={`group relative flex flex-col items-center text-center ${p.connected ? '' : 'opacity-50'}`}>
                        <Avatar name={p.name} size={68} ring="rgba(255,255,255,0.2)" />
                        <span className="mt-2 w-full truncate rounded-full bg-white/15 px-2 py-0.5 text-[13px] font-semibold">{p.name}</span>
                        <button onClick={() => kick(p.playerId)} aria-label={`Remove ${p.name}`}
                          className="absolute right-1 top-0 grid h-7 w-7 place-items-center rounded-full bg-bad text-white opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100">
                          <X className="h-4 w-4" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
              <button onClick={() => cmd('start')} className="btn-go mt-auto w-full" disabled={players.length === 0 || Boolean(busy)}>
                {busy === 'start' ? <Spinner /> : <><Play className="h-5 w-5 fill-current" aria-hidden /> Start the game</>}
              </button>
              {players.length === 0 && <p className="mt-3 text-center text-[13px] text-white/70">You can start once someone joins.</p>}
            </section>
          </div>
        )}

        {/* ---------------- Question / paused / reveal ---------------- */}
        {(phase === 'question' || phase === 'paused' || phase === 'reveal') && question && (
          <div className={phase === 'reveal' ? 'grid gap-6 lg:grid-cols-[1fr_360px]' : ''}>
            <section>
              <Progress value={question.index + 1} total={question.total} />
              <AnimatePresence mode="wait">
                <motion.div key={question.index} className="mt-6"
                  initial={reduce ? false : { y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
                  <StackCard>
                    <div className="flex items-start gap-6">
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] text-[#A9A5B8]">{quizTitle}</p>
                        <h1 className="mt-2 text-balance text-[28px] font-bold leading-tight sm:text-[38px]">{question.text}</h1>
                      </div>
                      {phase === 'question' && <Countdown deadline={deadline} skew={skew} timeLimit={question.timeLimit} variant="ring" />}
                      {phase === 'paused' && <div className="flex shrink-0 flex-col items-center"><Img3D name="sleeping" size={80} /><span className="text-[15px] font-semibold">Paused</span></div>}
                      {phase === 'reveal' && <Img3D name="bulb" size={90} className="shrink-0" />}
                    </div>
                    {question.imageUrl && <img src={question.imageUrl} alt="Picture for this question" className="mx-auto mt-5 max-h-64 rounded-2xl object-contain" />}
                    {question.code && <pre className="mt-5 overflow-x-auto rounded-2xl bg-[#16141F] p-5 font-mono text-[15px] text-[#E9E1FF]"><code>{question.code}</code></pre>}
                    <div className="mt-6 grid gap-3.5 md:grid-cols-2">
                      {question.options.map((o, i) => (
                        <OptionRow key={i} index={i} text={o} big
                          state={phase === 'reveal' && reveal ? (reveal.correctIndexes.includes(i) ? 'correct' : 'dim') : 'idle'} />
                      ))}
                    </div>
                    {phase === 'reveal' && reveal?.explanation && (
                      <p className="mt-5 rounded-2xl bg-[#F6F3FF] px-5 py-4 text-[16px] leading-relaxed text-[#5D5873]">{reveal.explanation}</p>
                    )}
                  </StackCard>
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                {phase === 'reveal' && reveal ? (
                  <div className="flex flex-wrap gap-2">
                    <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 font-semibold"><Check className="h-4 w-4" aria-hidden />{reveal.stats.correct} of {reveal.stats.answered} got it right</span>
                    <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 font-semibold"><Timer className="h-4 w-4" aria-hidden />Average {(reveal.stats.avgMs / 1000).toFixed(1)} s</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3" aria-live="polite">
                    <div className="flex -space-x-3">
                      {players.slice(0, 5).map(p => <Avatar key={p.playerId} name={p.name} size={40} ring="#40109E" />)}
                    </div>
                    <span className="text-[18px] font-bold tabular-nums">{answered.answered} of {players.length} answered</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {phase === 'question' && <>
                    <button onClick={() => cmd('pause')} disabled={Boolean(busy)} className="btn-light btn-sm"><Pause className="h-4 w-4" aria-hidden /> Pause</button>
                    <button onClick={() => cmd('skip')} disabled={Boolean(busy)} className="btn btn-sm bg-ink text-white hover:bg-black"><SkipForward className="h-4 w-4" aria-hidden /> Reveal now</button>
                  </>}
                  {phase === 'paused' && <button onClick={() => cmd('resume')} disabled={Boolean(busy)} className="btn-go btn-sm !min-h-[44px]"><Play className="h-4 w-4 fill-current" aria-hidden /> Resume</button>}
                  {phase === 'reveal' && reveal && (
                    <button onClick={() => cmd('next')} disabled={Boolean(busy)} className="btn-go min-w-[220px]">
                      {busy === 'next' ? <Spinner /> : <>{reveal.isLast ? 'Show final results' : 'Next question'} <ArrowRight className="h-5 w-5" aria-hidden /></>}
                    </button>
                  )}
                </div>
              </div>
            </section>

            {phase === 'reveal' && (
              <section className="rounded-[28px] bg-[#16141F]/85 p-5 backdrop-blur-sm">
                <h2 className="mb-4 text-[20px] font-bold">Leaderboard</h2>
                <LeaderboardList entries={leaderboard} onDark />
              </section>
            )}
          </div>
        )}

        {/* ---------------- Final results (dark leaderboard reference) ---------------- */}
        {phase === 'over' && (finale ? (
          <section className="mx-auto max-w-3xl text-center">
            <Confetti pieces={110} />
            <p className="text-[15px] text-white/60">{finale.quizTitle}</p>
            <h1 className="mt-1 text-[40px] font-bold">Leaderboard</h1>
            <div className="mx-auto mt-4 inline-flex rounded-full bg-white/10 p-1 text-[14px] font-semibold">
              <span className="rounded-full bg-blue px-5 py-2">Final results</span>
              <span className="px-5 py-2 text-white/60">{finale.totalPlayers} player{finale.totalPlayers === 1 ? '' : 's'}</span>
            </div>
            <div className="mt-14"><Podium entries={finale.podium} /></div>
            {finale.leaderboard.length > 3 && (
              <div className="mx-auto mt-10 max-w-xl rounded-[28px] bg-[#1D1C26] p-4 text-left"><LeaderboardList entries={finale.leaderboard.slice(3)} onDark /></div>
            )}
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <button onClick={hostAgain} className="btn bg-blue text-white hover:brightness-110">Host this quiz again</button>
              <button onClick={() => navigate('/dashboard')} className="btn-light">Back to my quizzes</button>
            </div>
          </section>
        ) : <LoadingScreen label="Adding up the scores…" art="chart" />)}
      </div>
    </main>
  );
}
