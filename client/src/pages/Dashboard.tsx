import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Sparkles, Play, Pencil, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { Quiz } from '../lib/types';
import { EmptyState, SkeletonRows } from '../components/ui';
import { Nimbus, Sticker, ShapeName } from '../components/art';
import { useAuth } from '../context/AuthContext';

// Quiz cards cycle through these colours and stickers so a long list stays easy to scan.
const CARD_THEMES: { bg: string; shape: ShapeName; fill: string }[] = [
  { bg: 'bg-sun', shape: 'star', fill: '#fff' },
  { bg: 'bg-[#3DD6C4]', shape: 'bolt', fill: '#FFC233' },
  { bg: 'bg-[#FF8A5B]', shape: 'heart', fill: '#fff' },
  { bg: 'bg-[#B79CFF]', shape: 'cloud', fill: '#fff' },
  { bg: 'bg-[#FF9EB5]', shape: 'spark', fill: '#FFC233' },
];

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState<Quiz[] | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api<{ quizzes: Quiz[] }>('/quizzes').then(r => setQuizzes(r.quizzes)).catch(e => { toast.error(e.message); setQuizzes([]); });
  }, []);

  const remove = async (id: string) => {
    try {
      await api(`/quizzes/${id}`, { method: 'DELETE' }, false);
      setQuizzes(q => q!.filter(x => x._id !== id));
      toast.success('Quiz deleted');
    } catch (e: any) { toast.error(e.message); }
    finally { setConfirmId(null); }
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <main className="dots min-h-[calc(100dvh-72px)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        {/* Greeting banner */}
        <section className="game-bg relative flex flex-col gap-6 overflow-hidden rounded-[32px] border-[3px] border-ink p-6 shadow-pop-lg sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <Sticker shape="star" size={34} className="absolute right-40 top-5 hidden sm:block" />
          <Sticker shape="spark" size={26} fill="#3DD6C4" className="absolute bottom-6 left-[45%] hidden sm:block" />
          <div className="relative">
            <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Hi {firstName}!</h1>
            <p className="mt-2 max-w-md text-[17px] text-white/80">Pick a quiz to host, or make a new one for your next session.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/quiz/new" className="btn-primary"><Plus className="h-5 w-5" aria-hidden /> New quiz</Link>
              <Link to="/generate" className="btn-ghost !border-ink !bg-white !text-ink"><Sparkles className="h-5 w-5" aria-hidden /> Draft with AI</Link>
            </div>
          </div>
          <Nimbus mood="wave" size={190} className="relative self-end sm:self-auto" />
        </section>

        <div className="mb-5 mt-10 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-extrabold">Your quizzes</h2>
          {quizzes && quizzes.length > 0 && <span className="pill">{quizzes.length} total</span>}
        </div>

        {quizzes === null ? <SkeletonRows rows={3} /> : quizzes.length === 0 ? (
          <EmptyState
            mood="think"
            title="No quizzes yet"
            hint="Create your first quiz for the next SBG BUK session, by hand or with an AI draft."
            action={<Link to="/quiz/new" className="btn-primary"><Plus className="h-5 w-5" aria-hidden /> Create a quiz</Link>}
          />
        ) : (
          <ul className="grid gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false}>
              {quizzes.map((q, i) => {
                const theme = CARD_THEMES[i % CARD_THEMES.length];
                const count = q.questionCount ?? q.questions?.length ?? 0;
                return (
                  <motion.li key={q._id} layout exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col overflow-hidden rounded-[26px] border-[3px] border-ink bg-surface shadow-pop-ink">
                    <div className={`relative flex h-28 items-end justify-between px-5 pb-3 ${theme.bg} text-ink`}>
                      <span className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[13px] font-bold">{q.category}</span>
                      <Sticker shape={theme.shape} fill={theme.fill} size={62} className="absolute right-4 top-3 rotate-12" />
                    </div>
                    <div className="flex flex-1 flex-col border-t-[3px] border-ink p-5">
                      <p className="font-display text-xl font-extrabold leading-tight">{q.title}</p>
                      <p className="mt-1 text-[14px] font-medium text-muted">
                        {count} question{count === 1 ? '' : 's'}{q.aiGenerated ? ', drafted with AI' : ''}
                      </p>
                      <div className="mt-auto flex items-center gap-2 pt-5">
                        <button onClick={() => navigate(`/host/${q._id}`)} className="btn-grape btn-sm flex-1" disabled={!count}
                          title={count ? undefined : 'Add a question before hosting'}>
                          <Play className="h-4 w-4" aria-hidden /> Host live
                        </button>
                        <Link to={`/quiz/${q._id}`} className="btn-ghost btn-sm" aria-label={`Edit ${q.title}`}><Pencil className="h-4 w-4" aria-hidden /> Edit</Link>
                        {confirmId === q._id ? (
                          <button onClick={() => remove(q._id)} className="btn-sm btn !bg-coral !text-white" autoFocus onBlur={() => setConfirmId(null)}>Delete?</button>
                        ) : (
                          <button onClick={() => setConfirmId(q._id)} className="btn-danger btn-sm !px-2.5" aria-label={`Delete ${q.title}`}><Trash2 className="h-4 w-4" /></button>
                        )}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </main>
  );
}
