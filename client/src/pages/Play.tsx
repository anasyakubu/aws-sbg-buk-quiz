import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { answerLive, joinLive, liveState } from '../lib/live';
import { getPlayerId, savePendingAnswer, getPendingAnswer, clearPendingAnswer } from '../lib/player';
import type { PublicQuestion } from '../lib/types';
import { Countdown, useRemaining } from '../components/Countdown';
import { LeaderboardList, Podium } from '../components/Leaderboard';
import { Confetti, LoadingScreen, Spinner, ordinal } from '../components/ui';
import { Avatar, Img3D } from '../components/three';
import { OptionRow, OptionState, Progress, StackCard, pad2 } from '../components/game';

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
    if (!question || timeUp || phase !== 'question') return;
    if (question.multi) setSelected(sel => (sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]));
    else void submit([i]);
  };

  const leave = () => navigate('/');

  /** Full-screen purple frame with the header from the quiz reference. */
  const frame = (children: React.ReactNode, center?: React.ReactNode, right?: React.ReactNode) => (
    <main className="quiz-bg safe-bottom flex min-h-dvh flex-col overflow-hidden">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-5">
        <header className="flex items-center justify-between gap-3">
          <button onClick={leave} className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 hover:bg-white/20" aria-label="Leave game (your score is kept)">
            <ArrowLeft className="h-6 w-6" />
          </button>
          {center ?? <span className="min-w-0 truncate text-[16px] font-semibold">{quizTitle || `Game ${pin}`}</span>}
          {right ?? (
            <span className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-white/15 pl-1.5 pr-3 text-[15px] font-bold tabular-nums" aria-label={`Score ${me.score}`}>
              <Img3D name="coin" size={30} className="!drop-shadow-none" />{me.score.toLocaleString()}
            </span>
          )}
        </header>
        {children}
      </div>
    </main>
  );

  const message = (art: Parameters<typeof Img3D>[0]['name'], title: string, text?: string, actions?: React.ReactNode) => frame(
    <motion.div initial={reduce ? false : { y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      className="flex flex-1 flex-col justify-center pb-16">
      <StackCard>
        <div className="flex flex-col items-center py-4 text-center">
          <Img3D name={art} size={110} />
          <h1 className="mt-4 text-[24px] font-bold leading-tight">{title}</h1>
          {text && <p className="mt-2 text-[15px] text-[#8A869A]">{text}</p>}
        </div>
      </StackCard>
      {actions && <div className="mt-8 grid gap-3">{actions}</div>}
    </motion.div>
  );

  if (phase === 'connecting') return connectionError
    ? message('satellite', "Can't reach the game", 'Check your internet connection, then try again. If the game has ended, join a new one.', <>
        <button onClick={() => window.location.reload()} className="btn-go w-full">Try again</button>
        <button onClick={() => navigate('/join')} className="btn-light w-full">Back to join</button>
      </>)
    : <main className="quiz-bg min-h-dvh"><LoadingScreen label="Joining the game…" art="rocket" /></main>;

  if (phase === 'kicked') return message('pensive', 'The host removed you from this game', undefined,
    <button onClick={() => navigate('/join')} className="btn-go w-full">Join another game</button>);

  if (phase === 'lobby') return frame(
    <div className="flex flex-1 flex-col items-center justify-center pb-16 text-center">
      <motion.div initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}
        className="relative">
        <Avatar name={nickname} size={168} ring="rgba(255,255,255,0.25)" />
        <Img3D name="sparkles" size={48} float className="absolute -right-6 -top-2" />
      </motion.div>
      <p className="mt-6 rounded-full bg-white px-5 py-2 text-[18px] font-bold text-ink">{nickname}</p>
      <h1 className="mt-8 text-[34px] font-bold leading-tight">You're in!</h1>
      <p className="mt-2 text-[16px] text-white/80">Look for your name on the big screen.</p>
      <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/15 py-1.5 pl-2 pr-4 text-[14px] font-semibold">
        <Img3D name="hourglass" size={28} className="!drop-shadow-none" />
        {playerCount} player{playerCount === 1 ? '' : 's'} waiting for the host
      </p>
    </div>
  );

  const showQuestion = (phase === 'question' || phase === 'paused' || phase === 'waiting' || phase === 'result') && question;

  if (showQuestion && question) {
    const revealing = phase === 'result' && result;
    const correctIdx: number[] = revealing ? result.correctIndexes || [] : [];
    const stateOf = (i: number): OptionState => {
      if (revealing) {
        if (correctIdx.includes(i)) return 'correct';
        if (selected.includes(i)) return 'wrong';
        return 'dim';
      }
      return selected.includes(i) ? 'selected' : 'idle';
    };
    const locked = phase !== 'question' || timeUp;

    return frame(
      <>
        {revealing && result.correct && <Confetti />}
        <div className="mt-6"><Progress value={question.index + 1} total={question.total} /></div>
        <div className="mt-3 flex items-center justify-between text-[14px] font-medium text-white/80">
          <span className="inline-flex items-center gap-1.5" aria-label={`Score ${me.score}`}><Img3D name="coin" size={22} className="!drop-shadow-none" />{me.score.toLocaleString()} points</span>
          {me.streak >= 2 && <span className="inline-flex items-center gap-1"><Img3D name="fire" size={20} className="!drop-shadow-none" />{me.streak} in a row</span>}
        </div>

        {/* result banner */}
        <AnimatePresence>
          {revealing && (
            <motion.div initial={reduce ? false : { scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className={`mt-4 flex items-center gap-3 rounded-[22px] px-4 py-3 ${result.correct ? 'bg-go' : result.answered ? 'bg-bad' : 'bg-royal-night'}`} role="status">
              <Img3D name={result.correct ? 'party' : result.answered ? 'pensive' : 'sleeping'} size={48} className="!drop-shadow-none" />
              <div className="min-w-0 flex-1">
                <p className="text-[18px] font-bold leading-tight">{result.correct ? 'Correct!' : result.answered ? 'Not quite' : 'Too slow'}</p>
                <p className="text-[13px] text-white/85">{result.rank ? `You're in ${ordinal(result.rank)} place` : 'Keep going'}</p>
              </div>
              <span className="text-[24px] font-bold tabular-nums">+{(result.correct ? result.points : 0).toLocaleString()}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div key={question.index} className="mt-5"
            initial={reduce ? false : { x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
            <StackCard>
              <p className="text-[15px] text-[#A9A5B8]">{question.multi ? 'Pick every correct answer' : quizTitle || 'Question'}</p>
              <h1 className="mt-2 text-[21px] font-bold leading-snug sm:text-[23px]">{question.text}</h1>
              {question.code && <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#16141F] p-4 font-mono text-[13px] leading-relaxed text-[#E9E1FF]"><code>{question.code}</code></pre>}
              {question.imageUrl && <img src={question.imageUrl} alt="Picture for this question" className="mt-4 max-h-52 w-full rounded-2xl object-contain" />}

              {phase === 'paused' || (timeUp && !revealing) ? (
                <div className="mt-6 flex flex-col items-center rounded-[22px] bg-[#F6F3FF] px-4 py-6 text-center">
                  <Img3D name={phase === 'paused' ? 'sleeping' : 'alarm'} size={64} />
                  <p className="mt-2 text-[17px] font-bold">{phase === 'paused' ? 'The host paused the game' : "Time's up!"}</p>
                  <p className="text-[14px] text-[#8A869A]">{phase === 'paused' ? 'The timer continues when they resume.' : 'Revealing the answer…'}</p>
                </div>
              ) : (
                <div className="mt-6 space-y-3.5">
                  {question.options.map((opt, i) => (
                    <OptionRow key={`${question.index}-${i}`} index={i} text={opt} state={stateOf(i)} multi={question.multi && !locked}
                      onClick={locked ? undefined : () => tap(i)} disabled={locked} />
                  ))}
                </div>
              )}
              {revealing && result.explanation && <p className="mt-4 rounded-2xl bg-[#F6F3FF] px-4 py-3 text-[14px] leading-relaxed text-[#5D5873]">{result.explanation}</p>}
            </StackCard>
          </motion.div>
        </AnimatePresence>

        <div className="mt-auto flex justify-center pb-4 pt-8">
          {phase === 'question' && question.multi && !timeUp ? (
            <button onClick={() => selected.length ? void submit(selected) : toast.error('Pick at least one answer.')} className="btn-go w-full max-w-[300px]">
              {selected.length ? `Submit ${selected.length} answer${selected.length > 1 ? 's' : ''}` : 'Submit'}
            </button>
          ) : phase === 'waiting' ? (
            <p className="flex items-center gap-2 rounded-full bg-white/15 px-5 py-3 text-[15px] font-semibold"><Spinner className="h-4 w-4" /> Answer locked in. Waiting for others…</p>
          ) : revealing ? (
            <p className="rounded-full bg-white/15 px-5 py-3 text-[15px] font-semibold">Next question coming up…</p>
          ) : phase === 'question' ? (
            <p className="text-[14px] text-white/75">Tap an answer. Faster answers score more.</p>
          ) : null}
        </div>
      </>,
      <span className="text-[18px] font-bold">{pad2(question.index + 1)} of {pad2(question.total)}</span>,
      phase === 'question' && !timeUp ? <Countdown deadline={deadline} skew={skew} timeLimit={question.timeLimit} /> : undefined
    );
  }

  // Result arrived but the question isn't known (e.g. page reloaded during the reveal).
  if (phase === 'result' && result) return message(result.correct ? 'party' : result.answered ? 'pensive' : 'sleeping',
    result.correct ? `Correct! +${result.points.toLocaleString()}` : result.answered ? 'Not quite' : 'Too slow',
    result.rank ? `You're in ${ordinal(result.rank)} place. Next question coming up…` : 'Next question coming up…');

  if (phase === 'over') {
    const board = finale?.leaderboard ?? [];
    const mine = board.find((e: any) => e.playerId === playerId);
    const podium = mine && mine.rank <= 3;
    return frame(
      <div className="pb-6">
        {podium && <Confetti pieces={90} />}
        <div className="mt-6 text-center">
          <h1 className="text-[30px] font-bold">{podium ? `You came ${ordinal(mine.rank)}!` : 'Final results'}</h1>
          <p className="mt-1 text-[15px] text-white/80">
            {mine ? `${mine.score.toLocaleString()} points, ${mine.correct} correct` : `Your score: ${me.score.toLocaleString()} points`}
          </p>
        </div>
        {board.length > 0 && (
          <>
            <div className="mt-10"><Podium entries={board.slice(0, 3)} /></div>
            {board.length > 3 && <div className="mt-8"><LeaderboardList entries={board.slice(3)} highlightId={playerId} onDark /></div>}
          </>
        )}
        <div className="mt-8 grid gap-3">
          <button onClick={() => { clearPendingAnswer(pin); navigate('/join'); }} className="btn-go w-full">Join another game</button>
          <button onClick={() => navigate('/')} className="btn-light w-full">Done</button>
        </div>
      </div>,
      <span className="text-[18px] font-bold">Game over</span>
    );
  }

  return <main className="quiz-bg min-h-dvh"><LoadingScreen label="Getting the next screen…" /></main>;
}
