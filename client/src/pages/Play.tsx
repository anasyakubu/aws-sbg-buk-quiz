import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, X, Flame } from 'lucide-react';
import { answerLive, joinLive, liveState } from '../lib/live';
import { getPlayerId, savePendingAnswer, getPendingAnswer, clearPendingAnswer } from '../lib/player';
import type { PublicQuestion } from '../lib/types';
import { Countdown, useRemaining } from '../components/Countdown';
import { LeaderboardList } from '../components/Leaderboard';
import { Confetti, LoadingScreen, Spinner, ordinal } from '../components/ui';
import { AnswerGlyph, Avatar, Coin, Nimbus, Sticker, Trophy, answerStyle } from '../components/art';

type Phase = 'connecting' | 'lobby' | 'question' | 'waiting' | 'result' | 'paused' | 'over' | 'kicked';

export default function Play() {
  const { pin = '' } = useParams();
  const navigate = useNavigate();
  const playerId = getPlayerId();

  const [phase, setPhase] = useState<Phase>('connecting');
  const [quizTitle, setQuizTitle] = useState('');
  const [playerCount, setPlayerCount] = useState(0);
  const [question, setQuestion] = useState<PublicQuestion | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [skew, setSkew] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [me, setMe] = useState({ score: 0, streak: 0 });
  const [result, setResult] = useState<any>(null);
  const [finale, setFinale] = useState<any>(null);
  const [connectionError, setConnectionError] = useState(false);
  const phaseRef = useRef<Phase>('connecting');
  phaseRef.current = phase;
  const questionRef = useRef<PublicQuestion | null>(null);
  questionRef.current = question;

  const reduce = useReducedMotion();
  const remaining = useRemaining(deadline, skew, phase === 'question');
  const timeUp = phase === 'question' && deadline > 0 && remaining <= 0;
  const nickname = localStorage.getItem('nickname') || 'Player';

  const currentQuestionIndex = useRef(-1);
  const loading = useRef(false);

  const applyJoined = (res: any) => {
    if (res.kicked) { setPhase('kicked'); return; }
    if (!res.state || !res.you) return;
    setQuizTitle(res.state.quizTitle);
    setPlayerCount(res.state.playerCount ?? res.state.players?.length ?? 0);
    setMe({ score: res.you.score, streak: res.you.streak });
    if (res.state.status === 'ended') {
      clearPendingAnswer(pin);
      if (res.finale) setFinale(res.finale);
      setPhase('over'); return;
    }
    if (res.state.status === 'reveal' && res.revealedResult) {
      clearPendingAnswer(pin);
      setResult(res.revealedResult);
      setPhase('result'); return;
    }
    if (res.activeQuestion) {
      const active = res.activeQuestion;
      setSkew(active.serverNow - Date.now());
      setDeadline(active.deadline);
      setQuestion(active.question);
      const changed = currentQuestionIndex.current !== active.question.index;
      if (changed) {
        currentQuestionIndex.current = active.question.index;
        setSelected([]);
        setResult(null);
      }
      const pending = getPendingAnswer(pin);
      if (active.alreadyAnswered) {
        clearPendingAnswer(pin);
        setPhase('waiting');
      } else if (pending && pending.questionIndex === active.question.index) {
        // A failed POST can be resent safely; MongoDB rejects duplicate answers.
        setPhase('waiting');
        void answerLive(pin, playerId, pending.questionIndex, pending.answer)
          .then(r => { if (r.ok || r.late) clearPendingAnswer(pin); })
          .catch(() => {});
      } else if (res.state.status === 'paused') setPhase('paused');
      else setPhase('question');
    } else {
      setPhase('lobby');
    }
  };

  useEffect(() => {
    let disposed = false;
    let failCount = 0;
    const name = localStorage.getItem('nickname') || 'Player';
    const poll = async () => {
      if (loading.current || disposed) return;
      loading.current = true;
      try {
        const res = await liveState(pin, playerId);
        if (!disposed) { applyJoined(res); setConnectionError(false); failCount = 0; }
      } catch (e) {
        if (++failCount >= 3 && !disposed) setConnectionError(true);
      } finally { loading.current = false; }
    };
    const start = async () => {
      try {
        await joinLive(pin, playerId, name);
        if (!disposed) await poll();
      } catch (e) {
        if (!disposed) {
          setConnectionError(true);
          if (e instanceof Error && /removed from this game/i.test(e.message)) setPhase('kicked');
          toast.error(e instanceof Error ? e.message : 'Cannot join live quiz.');
        }
      }
    };
    void start();
    const interval = window.setInterval(() => void poll(), 1400);
    return () => { disposed = true; window.clearInterval(interval); };
  }, [pin, playerId]);

  const submit = async (answer: number[]) => {
    const q = questionRef.current;
    if (!q || phaseRef.current !== 'question') return;
    if (navigator.vibrate) navigator.vibrate(25);
    savePendingAnswer(pin, q.index, answer);
    setSelected(answer);
    setPhase('waiting');
    try {
      const res = await answerLive(pin, playerId, q.index, answer);
      if (res.ok || res.late) clearPendingAnswer(pin);
      if (res.late) toast('Time was up before your answer arrived.');
    } catch (e) {
      // Keep the pending answer on network failure so the poll can replay it.
      toast.error(e instanceof Error ? e.message : 'Could not submit. Retrying…');
    }
  };

  const tap = (i: number) => {
    if (!question || timeUp) return;
    if (question.multi) setSelected(sel => (sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]));
    else void submit([i]);
  };

  const scoreBar = (
    <span className="flex items-center gap-2">
      {me.streak >= 2 && (
        <span className="flex items-center gap-1 rounded-full border-2 border-ink bg-[#FF8A5B] px-2.5 py-1 text-[14px] font-extrabold text-ink" title={`${me.streak} correct in a row`}>
          <Flame className="h-4 w-4" aria-hidden />{me.streak}
        </span>
      )}
      <span className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-white py-1 pl-1 pr-3 font-display text-[16px] font-extrabold tabular-nums text-ink shadow-pop-ink" aria-label={`Score ${me.score}`}>
        <Coin size={24} />{me.score.toLocaleString()}
      </span>
    </span>
  );

  const shell = (children: React.ReactNode, bg = 'game-bg') => (
    <main className={`${bg} safe-bottom relative flex min-h-dvh flex-col overflow-hidden`}>
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 py-4">
        <header className="mb-4 flex items-center justify-between gap-3">
          <span className="min-w-0 truncate font-display text-[15px] font-bold opacity-85">{quizTitle || `Game ${pin}`}</span>
          {scoreBar}
        </header>
        {children}
      </div>
    </main>
  );

  const center = (children: React.ReactNode) => (
    <motion.div initial={reduce ? false : { scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="flex flex-1 flex-col items-center justify-center pb-10 text-center">
      {children}
    </motion.div>
  );

  if (phase === 'connecting') return connectionError ? shell(center(
    <>
      <Nimbus mood="sad" size={170} />
      <h1 className="mt-5 font-display text-3xl font-extrabold">Can't reach the game</h1>
      <p className="mt-2 max-w-xs text-white/80">Check your internet connection, then try again. If the game has ended, join a new one.</p>
      <button onClick={() => window.location.reload()} className="btn-primary mt-6 w-full max-w-xs !border-ink !shadow-pop-ink">Try again</button>
      <button onClick={() => navigate('/join')} className="mt-4 font-bold underline decoration-2 underline-offset-4">Back to join</button>
    </>
  )) : <main className="game-bg min-h-dvh"><LoadingScreen dark label="Joining the game…" /></main>;

  if (phase === 'kicked') return shell(center(
    <>
      <Nimbus mood="sad" size={170} />
      <h1 className="mt-5 font-display text-3xl font-extrabold">The host removed you from this game</h1>
      <button onClick={() => navigate('/join')} className="btn-primary mt-6 w-full max-w-xs !border-ink !shadow-pop-ink">Join another game</button>
    </>
  ));

  if (phase === 'lobby') return shell(center(
    <>
      <div className="relative">
        <Sticker shape="star" size={40} className="absolute -left-8 top-2 rotate-12" />
        <Sticker shape="spark" size={30} fill="#3DD6C4" className="absolute -right-6 top-10" />
        <div className="animate-float"><Nimbus mood="wave" size={200} /></div>
      </div>
      <div className="mt-6 flex items-center gap-3 rounded-full border-[3px] border-ink bg-white py-1.5 pl-1.5 pr-5 text-ink shadow-pop-ink">
        <Avatar name={nickname} size={40} />
        <span className="font-display text-xl font-extrabold">{nickname}</span>
      </div>
      <h1 className="mt-6 font-display text-4xl font-extrabold">You're in!</h1>
      <p className="mt-2 text-[17px] text-white/85">Look for your name on the big screen.</p>
      <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-bold">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-mint" aria-hidden />
        {playerCount} player{playerCount === 1 ? '' : 's'} waiting for the host
      </p>
    </>
  ));

  if ((phase === 'question' || phase === 'paused') && question) {
    const longOptions = question.options.some(o => o.length > 28);
    return shell(
      <>
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-lg font-extrabold">{question.index + 1} of {question.total}</span>
          {phase === 'question' && <Countdown deadline={deadline} skew={skew} timeLimit={question.timeLimit} />}
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-ink/40" aria-hidden>
          <motion.div className="h-full rounded-full bg-mint" initial={false}
            animate={{ width: `${((question.index + 1) / question.total) * 100}%` }} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={question.index} initial={reduce ? false : { y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }}
            className="relative mt-5 rounded-[26px] border-[3px] border-ink bg-white p-5 text-ink shadow-pop-ink">
            <h1 className="text-balance font-display text-[22px] font-extrabold leading-snug sm:text-2xl">{question.text}</h1>
            {question.multi && <p className="mt-2 text-[14px] font-bold text-grape">Pick every correct answer, then lock in.</p>}
            {question.code && <pre className="mt-3 overflow-x-auto rounded-xl border-2 border-ink bg-ink p-3.5 font-mono text-[13px] leading-relaxed text-lilac"><code>{question.code}</code></pre>}
            {question.imageUrl && <img src={question.imageUrl} alt="Picture for this question" className="mt-3 max-h-56 w-full rounded-xl border-2 border-ink object-contain" />}
          </motion.div>
        </AnimatePresence>

        {phase === 'paused' || timeUp ? (
          <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-[26px] border-[3px] border-dashed border-white/40 p-6 text-center">
            <Nimbus mood={phase === 'paused' ? 'sleep' : 'wow'} size={130} />
            <p className="mt-3 font-display text-2xl font-extrabold">{phase === 'paused' ? 'The host paused the game' : "Time's up!"}</p>
            <p className="mt-1 text-white/80">{phase === 'paused' ? 'The timer continues when they resume.' : 'Revealing the answer…'}</p>
          </div>
        ) : (
          <div className={`mt-5 grid flex-1 content-start gap-3 ${longOptions ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {question.options.map((opt, i) => {
              const st = answerStyle(i);
              const on = selected.includes(i);
              return (
                <motion.button key={`${question.index}-${i}`} onClick={() => tap(i)}
                  initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 18, delay: i * 0.06 }}
                  whileTap={{ scale: 0.95 }}
                  aria-pressed={question.multi ? on : undefined}
                  aria-label={`${opt}${question.multi ? (on ? ', selected' : '') : ''}`}
                  className={`relative flex rounded-[22px] border-[3px] border-ink p-3.5 text-left font-display text-[17px] font-extrabold leading-tight shadow-pop-ink transition-[box-shadow,transform]
                    focus-visible:outline focus-visible:outline-[4px] focus-visible:outline-offset-2 focus-visible:outline-white
                    ${st.bg} ${st.text} ${longOptions ? 'min-h-[68px] items-center gap-3' : 'min-h-[128px] flex-col justify-between gap-3'}
                    ${on ? 'translate-y-[3px] !shadow-none ring-4 ring-white' : ''}`}>
                  <AnswerGlyph index={i} size={longOptions ? 30 : 34} />
                  <span>{opt}</span>
                  {question.multi && (
                    <span className={`absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full border-[3px] border-ink ${on ? 'bg-white text-ink' : 'bg-white/30 text-transparent'}`} aria-hidden>
                      <Check className="h-4 w-4" strokeWidth={4} />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}

        {question.multi && phase === 'question' && !timeUp && (
          <button onClick={() => selected.length ? void submit(selected) : toast.error('Pick at least one answer.')}
            className="btn-primary sticky bottom-[max(1rem,env(safe-area-inset-bottom))] mt-4 w-full !border-ink !text-lg !shadow-pop-ink">
            Lock in {selected.length ? `${selected.length} answer${selected.length > 1 ? 's' : ''}` : 'answers'}
          </button>
        )}
      </>
    );
  }

  if (phase === 'waiting') return shell(center(
    <>
      <div className="relative">
        <Sticker shape="spark" size={30} className="absolute -right-4 top-0 animate-float" />
        <Nimbus mood="think" size={190} />
      </div>
      <h1 className="mt-5 font-display text-4xl font-extrabold">Answer locked in</h1>
      {question && selected.length > 0 && (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {selected.map(i => (
            <span key={i} className={`flex items-center gap-2 rounded-2xl border-[3px] border-ink px-3 py-2 font-display font-extrabold ${answerStyle(i).bg} ${answerStyle(i).text}`}>
              <AnswerGlyph index={i} size={22} />{question.options[i]}
            </span>
          ))}
        </div>
      )}
      <p className="mt-5 flex items-center gap-2 text-white/85"><Spinner className="h-4 w-4" /> Waiting for everyone else…</p>
    </>
  ));

  if (phase === 'result' && result) {
    const correctIdx: number[] = result.correctIndexes || [];
    const tone = result.correct ? 'bg-mint text-ink' : result.answered ? 'bg-coral text-white' : 'bg-violet text-white';
    return shell(
      <>
        {result.correct && <Confetti />}
        {center(
          <>
            <motion.div initial={reduce ? false : { y: -20, rotate: -8 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 10 }}>
              <Nimbus mood={result.correct ? 'cheer' : result.answered ? 'sad' : 'sleep'} size={180} />
            </motion.div>
            <motion.p initial={reduce ? false : { scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12, delay: 0.1 }}
              className={`mt-4 inline-flex items-center gap-2 rounded-full border-[3px] border-ink px-5 py-2 font-display text-2xl font-extrabold shadow-pop-ink ${tone}`}>
              {result.correct ? <Check className="h-7 w-7" strokeWidth={4} aria-hidden /> : <X className="h-7 w-7" strokeWidth={4} aria-hidden />}
              {result.correct ? 'Correct!' : result.answered ? 'Not quite' : 'Too slow'}
            </motion.p>
            <p className="mt-4 font-display text-5xl font-extrabold tabular-nums">
              {result.correct ? `+${result.points.toLocaleString()}` : '+0'}
            </p>
            {result.correct && result.streak >= 2 && (
              <p className="mt-2 inline-flex items-center gap-1 font-bold text-sun"><Flame className="h-5 w-5" aria-hidden /> {result.streak} in a row, streak bonus!</p>
            )}
            {result.rank && <p className="mt-2 text-[17px] font-semibold text-white/90">You're in {ordinal(result.rank)} place</p>}

            {question && correctIdx.length > 0 && (
              <div className="mt-6 w-full space-y-2 text-left">
                <p className="text-[14px] font-bold text-white/75">{correctIdx.length > 1 ? 'Correct answers' : 'Correct answer'}</p>
                {question.options.map((opt, i) => {
                  const isCorrect = correctIdx.includes(i);
                  const picked = selected.includes(i);
                  if (!isCorrect && !picked) return null;
                  return (
                    <div key={i} className={`flex items-center gap-3 rounded-2xl border-[3px] border-ink bg-white px-4 py-3 font-bold text-ink ${isCorrect ? '' : 'opacity-80'}`}>
                      <AnswerGlyph index={i} size={22} />
                      <span className="flex-1">{opt}</span>
                      <span className={`grid h-7 w-7 place-items-center rounded-full border-2 border-ink ${isCorrect ? 'bg-mint' : 'bg-coral text-white'}`}
                        aria-label={isCorrect ? 'correct' : 'your answer, incorrect'}>
                        {isCorrect ? <Check className="h-4 w-4" strokeWidth={4} /> : <X className="h-4 w-4" strokeWidth={4} />}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
            {result.explanation && <p className="mt-4 w-full rounded-2xl border-2 border-white/30 bg-white/10 px-4 py-3 text-left text-[15px] leading-relaxed">{result.explanation}</p>}
            <p className="mt-5 text-[14px] text-white/70">Next question coming up…</p>
          </>
        )}
      </>
    );
  }

  if (phase === 'over') {
    const mine = finale?.leaderboard?.find((e: any) => e.playerId === playerId);
    const podium = mine && mine.rank <= 3;
    return shell(
      <>
        {podium && <Confetti pieces={90} />}
        <div className="flex flex-col items-center pt-2 text-center">
          {podium ? <Trophy size={96} /> : <Nimbus mood="happy" size={150} />}
          <h1 className="mt-3 font-display text-4xl font-extrabold">{podium ? `You came ${ordinal(mine.rank)}!` : 'Game over'}</h1>
          <p className="mt-2 text-[17px] text-white/85">
            {mine ? `${mine.score.toLocaleString()} points, ${mine.correct} correct` : `Final score: ${me.score.toLocaleString()} points`}
          </p>
        </div>
        {finale?.leaderboard?.length > 0 && (
          <div className="mt-6 rounded-[26px] border-[3px] border-ink bg-white/10 p-3">
            <LeaderboardList entries={finale.leaderboard} highlightId={playerId} dark />
          </div>
        )}
        <div className="mt-6 grid gap-3">
          <button onClick={() => { clearPendingAnswer(pin); navigate('/join'); }} className="btn-primary w-full !border-ink !shadow-pop-ink">Join another game</button>
          <button onClick={() => navigate('/')} className="btn-ghost w-full !border-ink !bg-white !text-ink !shadow-pop-ink">Done</button>
        </div>
      </>
    );
  }

  return <main className="game-bg min-h-dvh"><LoadingScreen dark label="Getting the next screen…" /></main>;
}
