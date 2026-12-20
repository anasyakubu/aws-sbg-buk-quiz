import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Play, Pencil, Trash2, Search, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { Quiz } from '../lib/types';
import { EmptyState, SkeletonRows } from '../components/ui';
import { Img3D, quizArt } from '../components/three';
import { useAuth } from '../context/AuthContext';

// Card gradients and matching glow, like the character cards in the reference.
const CARD_COLORS = [
  { bg: 'from-[#FFC93C] to-[#FF9F1C]', glow: 'shadow-[0_24px_40px_-18px_rgba(255,159,28,0.7)]' },
  { bg: 'from-[#FF8A5B] to-[#F2545B]', glow: 'shadow-[0_24px_40px_-18px_rgba(242,84,91,0.7)]' },
  { bg: 'from-[#3EDBF0] to-[#1FA2D6]', glow: 'shadow-[0_24px_40px_-18px_rgba(31,162,214,0.7)]' },
  { bg: 'from-[#A57BFF] to-[#6A3DF0]', glow: 'shadow-[0_24px_40px_-18px_rgba(106,61,240,0.7)]' },
  { bg: 'from-[#5EE7B0] to-[#1FB37E]', glow: 'shadow-[0_24px_40px_-18px_rgba(31,179,126,0.7)]' },
];

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState<Quiz[] | null>(null);
  const [query, setQuery] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api<{ quizzes: Quiz[] }>('/quizzes').then(r => setQuizzes(r.quizzes)).catch(e => { toast.error(e.message); setQuizzes([]); });
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (quizzes ?? []).filter(x => !q || `${x.title} ${x.category}`.toLowerCase().includes(q));
  }, [quizzes, query]);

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
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      {/* Banner, in the style of the dark game-store hero */}
      <section className="relative overflow-hidden rounded-[32px] bg-[#16141F] px-6 py-9 text-white sm:px-10">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:44px_44px]" aria-hidden />
        <div className="absolute -right-6 bottom-0 hidden items-end sm:flex" aria-hidden>
          <Img3D name="rocket" size={120} className="mb-16 -rotate-12" />
          <Img3D name="controller" size={190} className="-mb-6 rotate-[-14deg]" />
        </div>
        <div className="relative max-w-lg">
          <p className="chip !bg-white/10 !text-white"><Img3D name="sparkles" size={16} className="!drop-shadow-none" /> {quizzes ? `${quizzes.length} quiz${quizzes.length === 1 ? '' : 'zes'} ready` : 'Loading your quizzes'}</p>
          <h1 className="mt-4 text-[34px] font-bold leading-tight sm:text-[44px]">Hi {firstName}, ready to host?</h1>
          <p className="mt-2 text-[15px] text-white/65">Pick a quiz below, or make a new one for your next session.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/quiz/new" className="btn-violet"><Plus className="h-5 w-5" aria-hidden /> New quiz</Link>
            <Link to="/generate" className="btn-light"><Sparkles className="h-5 w-5" aria-hidden /> Draft with AI</Link>
          </div>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[24px] font-bold">Your quizzes</h2>
        {quizzes && quizzes.length > 0 && (
          <label className="relative w-full sm:w-72">
            <span className="sr-only">Search your quizzes</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search quizzes…" className="input !rounded-full !border-transparent !py-2.5 pl-10 shadow-soft" />
          </label>
        )}
      </div>

      <div className="mt-6">
        {quizzes === null ? <SkeletonRows rows={3} /> : quizzes.length === 0 ? (
          <EmptyState art="memo" title="No quizzes yet"
            hint="Create your first quiz for the next SBG BUK session, by hand or with an AI draft."
            action={<Link to="/quiz/new" className="btn-violet"><Plus className="h-5 w-5" aria-hidden /> Create a quiz</Link>} />
        ) : shown.length === 0 ? (
          <p className="py-10 text-center text-muted">No quizzes match "{query}".</p>
        ) : (
          <ul className="grid gap-x-6 gap-y-16 pt-12 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false}>
              {shown.map((q, i) => {
                const c = CARD_COLORS[i % CARD_COLORS.length];
                const count = q.questionCount ?? q.questions?.length ?? 0;
                return (
                  <motion.li key={q._id} layout exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className={`relative flex min-h-[250px] flex-col rounded-[30px] bg-gradient-to-br ${c.bg} ${c.glow} px-6 pb-5 pt-24 text-white`}>
                    <Img3D name={quizArt(q.category, q.title)} size={130} className="absolute -top-12 left-4" />
                    <span className="absolute right-5 top-5 rounded-full bg-white/25 px-3 py-1 text-[12px] font-semibold backdrop-blur">{q.category}</span>
                    <p className="text-[22px] font-bold leading-tight">{q.title}</p>
                    <p className="mt-1 text-[13px] font-medium text-white/85">
                      {count} question{count === 1 ? '' : 's'}{q.aiGenerated ? ', drafted with AI' : ''}
                    </p>
                    <div className="mt-auto flex items-center gap-2 pt-5">
                      <button onClick={() => navigate(`/host/${q._id}`)} disabled={!count}
                        title={count ? undefined : 'Add a question before hosting'}
                        className="btn btn-sm flex-1 bg-white text-ink hover:bg-white/90">
                        <Play className="h-4 w-4 fill-current" aria-hidden /> Host live
                      </button>
                      <Link to={`/quiz/${q._id}`} className="btn-icon !h-[38px] !w-[38px] bg-white/25 text-white hover:bg-white/35" aria-label={`Edit ${q.title}`}><Pencil className="h-4 w-4" /></Link>
                      {confirmId === q._id ? (
                        <button onClick={() => remove(q._id)} onBlur={() => setConfirmId(null)} autoFocus className="btn btn-sm bg-bad text-white">Delete</button>
                      ) : (
                        <button onClick={() => setConfirmId(q._id)} className="btn-icon !h-[38px] !w-[38px] bg-white/25 text-white hover:bg-white/35" aria-label={`Delete ${q.title}`}><Trash2 className="h-4 w-4" /></button>
                      )}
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
