import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Trash2, Check, Save, ArrowLeft, ChevronUp, ChevronDown, ImagePlus } from 'lucide-react';
import { api } from '../lib/api';
import type { Question, Quiz } from '../lib/types';
import { Field, LoadingScreen, Spinner } from '../components/ui';
import { AnswerGlyph, Nimbus, answerStyle } from '../components/art';

const blankQuestion = (): Question => ({
  type: 'multiple_choice', text: '', options: ['', '', '', ''], correctIndexes: [0],
  timeLimit: 20, points: 1000, explanation: '', difficulty: 'medium',
});

export default function QuizEditor() {
  const { id } = useParams();
  const { state } = useLocation() as { state?: { draft?: Partial<Quiz> } };
  const navigate = useNavigate();
  const [meta, setMeta] = useState({ title: '', description: '', category: 'AWS' });
  const [questions, setQuestions] = useState<Question[]>([blankQuestion()]);
  const [categories, setCategories] = useState<string[]>(['AWS']);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(id));
  const [aiGenerated, setAiGenerated] = useState(false);

  useEffect(() => {
    api<{ categories: string[] }>('/quizzes/categories').then(r => setCategories(r.categories)).catch(() => {});
    if (state?.draft) {
      setMeta({ title: state.draft.title || '', description: state.draft.description || '', category: state.draft.category || 'AWS' });
      if (state.draft.questions?.length) setQuestions(state.draft.questions as Question[]);
      setAiGenerated(Boolean(state.draft.aiGenerated));
    }
    if (id) {
      api<{ quiz: Quiz }>(`/quizzes/${id}`)
        .then(({ quiz }) => {
          setMeta({ title: quiz.title, description: quiz.description || '', category: quiz.category });
          setQuestions(quiz.questions.length ? quiz.questions : [blankQuestion()]);
          setAiGenerated(quiz.aiGenerated);
        })
        .catch(e => { toast.error(e.message); navigate('/dashboard'); })
        .finally(() => setLoading(false));
    }
  }, [id]); // eslint-disable-line

  const updateQ = (i: number, patch: Partial<Question>) =>
    setQuestions(qs => qs.map((q, j) => (j === i ? { ...q, ...patch } : q)));

  const setType = (i: number, type: Question['type']) => {
    const q = questions[i];
    if (type === 'true_false') updateQ(i, { type, options: ['True', 'False'], correctIndexes: [0] });
    else if (q.type === 'true_false') updateQ(i, { type, options: ['', '', '', ''], correctIndexes: [0] });
    else updateQ(i, { type, correctIndexes: type === 'multiple_answer' ? q.correctIndexes : [q.correctIndexes[0] ?? 0] });
  };

  const toggleCorrect = (qi: number, oi: number) => {
    const q = questions[qi];
    if (q.type === 'multiple_answer') {
      const set = new Set(q.correctIndexes);
      set.has(oi) ? set.delete(oi) : set.add(oi);
      if (set.size) updateQ(qi, { correctIndexes: [...set].sort((a, b) => a - b) });
    } else updateQ(qi, { correctIndexes: [oi] });
  };

  const move = (i: number, dir: -1 | 1) => setQuestions(qs => {
    const j = i + dir;
    if (j < 0 || j >= qs.length) return qs;
    const copy = [...qs];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  });

  const validate = (): string | null => {
    if (meta.title.trim().length < 2) return 'Give the quiz a title.';
    if (!questions.length) return 'Add at least one question.';
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) return `Question ${i + 1} needs text.`;
      if (q.options.some(o => !o.trim())) return `Question ${i + 1} has an empty answer. Fill it in or remove it.`;
      if (q.correctIndexes.some(c => c >= q.options.length)) return `Question ${i + 1}: mark which answer is correct.`;
      if (!q.correctIndexes.length) return `Question ${i + 1} needs a correct answer.`;
    }
    return null;
  };

  const save = async () => {
    if (busy) return;
    const problem = validate();
    if (problem) return toast.error(problem);
    setBusy(true);
    const body = JSON.stringify({
      ...meta, aiGenerated,
      questions: questions.map(({ _id, ...q }) => ({ ...q, options: q.options.map(o => o.trim()), text: q.text.trim(), imageUrl: q.imageUrl?.trim() || undefined })),
    });
    try {
      if (id) await api(`/quizzes/${id}`, { method: 'PUT', body }, false);
      else await api('/quizzes', { method: 'POST', body }, false);
      toast.success(id ? 'Changes saved' : 'Quiz created');
      navigate('/dashboard');
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  if (loading) return <LoadingScreen label="Opening your quiz…" />;

  const removeOption = (i: number, oi: number) => {
    const q = questions[i];
    const kept = q.correctIndexes.filter(c => c !== oi).map(c => (c > oi ? c - 1 : c));
    updateQ(i, { options: q.options.filter((_, j) => j !== oi), correctIndexes: kept.length ? kept : [0] });
  };

  return (
    <main className="dots min-h-[calc(100dvh-72px)]">
      <div className="mx-auto max-w-3xl px-4 pb-32 pt-8">
        <button onClick={() => navigate('/dashboard')} className="btn-ghost btn-sm mb-6"><ArrowLeft className="h-4 w-4" aria-hidden /> My quizzes</button>

        <section className="card relative overflow-visible p-6 sm:p-7">
          <Nimbus mood="think" size={110} className="absolute -top-16 right-4 hidden sm:block" />
          <h1 className="font-display text-3xl font-extrabold">{id ? 'Edit quiz' : 'New quiz'}</h1>
          {aiGenerated && <p className="pill mt-3 bg-sun/60">Drafted with AI. Check each answer before hosting.</p>}
          <div className="mt-5 space-y-4">
            <Field label="Quiz title" htmlFor="title">
              <input id="title" className="input font-display text-lg font-bold" placeholder="e.g. AWS Fundamentals, week 3" value={meta.title} onChange={e => setMeta(m => ({ ...m, title: e.target.value }))} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category" htmlFor="cat">
                <select id="cat" className="input" value={meta.category} onChange={e => setMeta(m => ({ ...m, category: e.target.value }))}>
                  {[...new Set([meta.category, ...categories])].map(c => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Description (optional)" htmlFor="desc">
                <input id="desc" className="input" value={meta.description} onChange={e => setMeta(m => ({ ...m, description: e.target.value }))} />
              </Field>
            </div>
          </div>
        </section>

        <ol className="mt-8 space-y-7">
          {questions.map((q, i) => (
            <li key={i} className="card overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b-2 border-line bg-lilac px-5 py-3 text-ink dark:bg-grape dark:text-white">
                <span className="flex items-center gap-2 font-display text-lg font-extrabold">
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-sun text-[15px] text-ink">{i + 1}</span>
                  Question {i + 1} of {questions.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => move(i, -1)} disabled={i === 0} className="btn-ghost btn-icon !h-9 !w-9" aria-label={`Move question ${i + 1} up`}><ChevronUp className="h-4 w-4" /></button>
                  <button onClick={() => move(i, 1)} disabled={i === questions.length - 1} className="btn-ghost btn-icon !h-9 !w-9" aria-label={`Move question ${i + 1} down`}><ChevronDown className="h-4 w-4" /></button>
                  <button onClick={() => setQuestions(qs => qs.length > 1 ? qs.filter((_, j) => j !== i) : qs)} disabled={questions.length === 1} className="btn-danger btn-icon !h-9 !w-9" aria-label={`Delete question ${i + 1}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                <Field label="Question" htmlFor={`text-${i}`}>
                  <textarea id={`text-${i}`} rows={2} className="input resize-y font-display text-lg font-bold" placeholder="What do you want to ask?" value={q.text} onChange={e => updateQ(i, { text: e.target.value })} />
                </Field>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Type" htmlFor={`type-${i}`}>
                    <select id={`type-${i}`} className="input" value={q.type} onChange={e => setType(i, e.target.value as Question['type'])}>
                      <option value="multiple_choice">Multiple choice</option>
                      <option value="true_false">True or false</option>
                      <option value="multiple_answer">Several correct answers</option>
                      <option value="code_output">Code output</option>
                      <option value="image">Picture question</option>
                    </select>
                  </Field>
                  <Field label="Time limit (seconds)" htmlFor={`time-${i}`}>
                    <input id={`time-${i}`} type="number" min={5} max={300} className="input" value={q.timeLimit} onChange={e => updateQ(i, { timeLimit: Math.max(5, Math.min(300, Number(e.target.value) || 20)) })} />
                  </Field>
                  <Field label="Points" htmlFor={`pts-${i}`}>
                    <input id={`pts-${i}`} type="number" min={0} max={5000} step={100} className="input" value={q.points} onChange={e => updateQ(i, { points: Math.max(0, Math.min(5000, Number(e.target.value) || 0)) })} />
                  </Field>
                </div>

                {q.type === 'code_output' && (
                  <Field label="Code snippet" htmlFor={`code-${i}`}>
                    <textarea id={`code-${i}`} rows={5} spellCheck={false} className="input resize-y !bg-ink font-mono text-[14px] !text-lilac" value={q.code || ''} onChange={e => updateQ(i, { code: e.target.value })} />
                  </Field>
                )}

                {(q.type === 'image' || q.imageUrl) && (
                  <Field label="Picture URL" htmlFor={`img-${i}`} hint="A public https link to a JPG, PNG or GIF.">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-line bg-lilac text-ink">
                        {q.imageUrl ? <img src={q.imageUrl} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-5 w-5" aria-hidden />}
                      </span>
                      <input id={`img-${i}`} type="url" className="input" placeholder="https://…" value={q.imageUrl || ''} onChange={e => updateQ(i, { imageUrl: e.target.value })} />
                    </div>
                  </Field>
                )}

                <fieldset>
                  <legend className="label">Answers <span className="font-medium text-muted">(tap the circle to mark {q.type === 'multiple_answer' ? 'every correct answer' : 'the correct one'})</span></legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {q.options.map((opt, oi) => {
                      const correct = q.correctIndexes.includes(oi);
                      const st = answerStyle(oi);
                      return (
                        <div key={oi} className={`flex items-center gap-2 rounded-2xl border-2 border-ink p-2 ${st.bg} ${correct ? 'shadow-pop-ink' : ''}`}>
                          <span className="pl-1"><AnswerGlyph index={oi} size={26} /></span>
                          <input className="min-w-0 flex-1 rounded-xl border-2 border-ink bg-white px-3 py-2 text-[15px] font-bold text-ink outline-none placeholder:font-medium placeholder:text-ink/40 focus:ring-4 focus:ring-white/60 disabled:opacity-90"
                            placeholder={`Answer ${oi + 1}`} value={opt} aria-label={`Answer ${oi + 1}`}
                            disabled={q.type === 'true_false'}
                            onChange={e => updateQ(i, { options: q.options.map((o, j) => (j === oi ? e.target.value : o)) })} />
                          <button type="button" onClick={() => toggleCorrect(i, oi)}
                            aria-pressed={correct}
                            aria-label={`Answer ${oi + 1} is ${correct ? 'correct' : 'not correct'}`}
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink transition ${correct ? 'bg-mint text-ink' : 'bg-white/70 text-transparent hover:text-ink/30'}`}>
                            <Check className="h-5 w-5" strokeWidth={3.5} />
                          </button>
                          {q.type !== 'true_false' && q.options.length > 2 && (
                            <button type="button" className="grid h-9 w-7 shrink-0 place-items-center rounded-lg text-ink/70 hover:text-ink" aria-label={`Remove answer ${oi + 1}`}
                              onClick={() => removeOption(i, oi)}>
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {q.type !== 'true_false' && q.options.length < 6 && (
                    <button type="button" onClick={() => updateQ(i, { options: [...q.options, ''] })} className="btn-ghost btn-sm mt-3">
                      <Plus className="h-4 w-4" aria-hidden /> Add answer
                    </button>
                  )}
                </fieldset>

                <Field label="Explanation shown after the reveal (optional)" htmlFor={`exp-${i}`}>
                  <textarea id={`exp-${i}`} rows={2} className="input resize-y" value={q.explanation || ''} onChange={e => updateQ(i, { explanation: e.target.value })} />
                </Field>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t-2 border-line bg-bg/95 px-4 pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl gap-3">
          <button onClick={() => setQuestions(qs => [...qs, blankQuestion()])} className="btn-ghost flex-1"><Plus className="h-5 w-5" aria-hidden /> Add question</button>
          <button onClick={save} className="btn-primary flex-1" disabled={busy}>{busy ? <Spinner /> : <><Save className="h-5 w-5" aria-hidden /> {id ? 'Save changes' : 'Create quiz'}</>}</button>
        </div>
      </div>
    </main>
  );
}
