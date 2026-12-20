import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import type { Question } from '../lib/types';
import { Alert, Field, Spinner } from '../components/ui';
import { Nimbus, Sticker } from '../components/art';

interface Provider { id: 'openai' | 'anthropic'; name: string; configured: boolean; }

export default function AIGenerate() {
  const navigate = useNavigate();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [form, setForm] = useState({
    provider: 'anthropic' as 'openai' | 'anthropic',
    topic: '', difficulty: 'mixed', count: 5, language: '', audience: '', timePerQuestion: 20,
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ providers: Provider[] }>('/ai/providers').then(r => {
      setProviders(r.providers);
      const first = r.providers.find(p => p.configured);
      if (first) setForm(f => ({ ...f, provider: first.id }));
    }).catch(() => {});
  }, []);

  const generate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!form.topic.trim()) return toast.error('Enter a topic for the quiz.');
    setBusy(true);
    try {
      const { questions } = await api<{ questions: Question[] }>('/ai/generate', {
        method: 'POST',
        body: JSON.stringify({ ...form, language: form.language || undefined, audience: form.audience || undefined }),
      }, false);
      toast.success(`Drafted ${questions.length} questions. Review them before hosting.`);
      navigate('/quiz/new', {
        state: { draft: { title: `${form.topic.trim()} quiz`, category: 'AWS', aiGenerated: true, questions } },
      });
    } catch (err: any) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  // If the provider list could not load, let the server decide and report any problem.
  const anyConfigured = providers.length === 0 || providers.some(p => p.configured);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm(f => ({ ...f, [k]: v }));

  return (
    <main className="dots min-h-[calc(100dvh-72px)]">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <button onClick={() => navigate('/dashboard')} className="btn-ghost btn-sm mb-6"><ArrowLeft className="h-4 w-4" aria-hidden /> My quizzes</button>

        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-tight">Draft a quiz with AI</h1>
            <p className="mt-2 max-w-md text-[16px] text-muted">The draft opens in the editor. Nothing goes live until you have checked every question.</p>
          </div>
          <div className="relative hidden shrink-0 sm:block">
            <Sticker shape="spark" size={30} className="absolute -left-4 top-0" />
            <Nimbus mood={busy ? 'think' : 'cool'} size={150} />
          </div>
        </div>

        {!anyConfigured && (
          <div className="mt-6"><Alert tone="info">No AI provider is set up yet. Add OPENAI_API_KEY or ANTHROPIC_API_KEY to the server environment.</Alert></div>
        )}

        <form onSubmit={generate} className="card mt-6 space-y-5 p-6 sm:p-7">
          <Field label="Topic" htmlFor="topic">
            <input id="topic" required className="input font-display text-lg font-bold" placeholder="e.g. Amazon S3 storage classes" value={form.topic} onChange={e => set('topic', e.target.value)} />
          </Field>

          {providers.length > 0 && (
            <fieldset>
              <legend className="label">AI provider</legend>
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="AI provider">
                {providers.map(p => (
                  <button key={p.id} type="button" role="radio" aria-checked={form.provider === p.id}
                    disabled={!p.configured} onClick={() => set('provider', p.id)}
                    className={`rounded-2xl border-2 border-line px-3 py-3 text-[15px] font-bold transition disabled:opacity-40 ${form.provider === p.id ? 'bg-sun text-ink shadow-pop-sm' : 'bg-surface hover:bg-line/5'}`}>
                    {p.name}{!p.configured && <span className="block text-[12px] font-semibold">Not set up</span>}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend className="label">Difficulty</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Difficulty">
              {['easy', 'medium', 'hard', 'mixed'].map(d => (
                <button key={d} type="button" role="radio" aria-checked={form.difficulty === d} onClick={() => set('difficulty', d)}
                  className={`rounded-full border-2 border-line px-4 py-1.5 text-[15px] font-bold capitalize transition ${form.difficulty === d ? 'bg-grape text-white' : 'bg-surface hover:bg-line/5'}`}>
                  {d}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`Number of questions: ${form.count}`} htmlFor="count">
              <input id="count" type="range" min={1} max={20} className="w-full accent-[#4B1FB8]" value={form.count} onChange={e => set('count', Number(e.target.value))} />
            </Field>
            <Field label="Seconds per question" htmlFor="tpq">
              <input id="tpq" type="number" min={5} max={300} className="input" value={form.timePerQuestion} onChange={e => set('timePerQuestion', Math.max(5, Math.min(300, Number(e.target.value) || 20)))} />
            </Field>
            <Field label="Programming language (optional)" htmlFor="lang">
              <input id="lang" className="input" placeholder="e.g. Python" value={form.language} onChange={e => set('language', e.target.value)} />
            </Field>
            <Field label="Audience (optional)" htmlFor="aud">
              <input id="aud" className="input" placeholder="e.g. first-year students" value={form.audience} onChange={e => set('audience', e.target.value)} />
            </Field>
          </div>

          <button className="btn-primary w-full" disabled={busy || !anyConfigured}>
            {busy ? <><Spinner /> Writing {form.count} questions…</> : <><Sparkles className="h-5 w-5" aria-hidden /> Draft questions</>}
          </button>
        </form>
      </div>
    </main>
  );
}
