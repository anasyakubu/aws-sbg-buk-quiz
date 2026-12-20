import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogOut } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Field, Spinner } from '../components/ui';
import { Art, Avatar, Img3D } from '../components/three';

interface Played { id: string; score: number; rank: number; accuracy: number; }

/** Badges are earned from game history; locked ones are shown greyed out. */
function badges(games: Played[]): { art: Art; label: string; earned: boolean }[] {
  return [
    { art: 'medal1', label: 'First win', earned: games.some(g => g.rank === 1) },
    { art: 'hundred', label: 'Perfect game', earned: games.some(g => g.accuracy === 100) },
    { art: 'fire', label: '5 games', earned: games.length >= 5 },
    { art: 'gem', label: '10,000 points', earned: games.reduce((n, g) => n + g.score, 0) >= 10000 },
  ];
}

export default function Profile() {
  const { user, refresh, signOut } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || '', institution: user?.institution || '',
    department: user?.department || '', skillLevel: user?.skillLevel || 'beginner',
    avatarUrl: user?.avatarUrl || '',
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState<'profile' | 'password' | null>(null);
  const [games, setGames] = useState<Played[]>([]);

  useEffect(() => { api<{ history: Played[] }>('/results/history').then(r => setGames(r.history)).catch(() => {}); }, []);

  const wins = games.filter(g => g.rank === 1).length;
  const points = games.reduce((n, g) => n + g.score, 0);
  const accuracy = games.length ? Math.round(games.reduce((n, g) => n + g.accuracy, 0) / games.length) : 0;
  const best = games.length ? Math.min(...games.map(g => g.rank)) : null;

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy('profile');
    try {
      await api('/auth/profile', { method: 'PATCH', body: JSON.stringify({ ...form, name: form.name.trim() }) }, false);
      await refresh();
      toast.success('Profile saved');
    } catch (err: any) { toast.error(err.message); }
    finally { setBusy(null); }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (pw.newPassword.length < 8) return toast.error('Use at least 8 characters for the new password.');
    setBusy('password');
    try {
      await api('/auth/change-password', { method: 'POST', body: JSON.stringify(pw) }, false);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password changed');
    } catch (err: any) { toast.error(err.message); }
    finally { setBusy(null); }
  };

  const firstName = (user?.name || '').split(' ')[0];

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-6">
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        {/* Player card, after the 3D profile reference */}
        <section className="relative self-start overflow-hidden rounded-[36px] bg-gradient-to-b from-[#BFD9FF] to-[#EAF2FF] px-6 pb-7 pt-8 text-center text-ink">
          <p className="text-[14px] font-semibold text-ink/70">Overview</p>
          <h1 className="mt-1 break-words font-display text-[56px] uppercase leading-none">{firstName}</h1>
          <div className="mt-4 flex items-center justify-between">
            <div><p className="text-[28px] font-bold leading-none">{games.length}</p><p className="mt-1 text-[12px] text-ink/60">games</p></div>
            {form.avatarUrl
              ? <img src={form.avatarUrl} alt="" className="h-36 w-36 rounded-full object-cover shadow-lift ring-8 ring-white/70" />
              : <Avatar name={user?.name || '?'} size={144} ring="rgba(255,255,255,0.7)" />}
            <div><p className="text-[28px] font-bold leading-none">{wins}</p><p className="mt-1 text-[12px] text-ink/60">wins</p></div>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-left">
            {[
              { art: 'coin' as Art, k: 'Total points', v: points.toLocaleString() },
              { art: 'bolt' as Art, k: 'Accuracy', v: `${accuracy}%` },
              { art: 'trophy' as Art, k: 'Best finish', v: best ? `#${best}` : 'None yet' },
              { art: 'gradcap' as Art, k: 'Level', v: form.skillLevel },
            ].map(s => (
              <div key={s.k} className="flex items-center gap-2 rounded-2xl bg-white/70 px-3 py-2">
                <Img3D name={s.art} size={28} className="!drop-shadow-none" />
                <div className="min-w-0"><dt className="text-[11px] text-ink/60">{s.k}</dt><dd className="truncate text-[14px] font-bold capitalize">{s.v}</dd></div>
              </div>
            ))}
          </dl>
          <ul className="mt-6 flex justify-center gap-3" aria-label="Badges">
            {badges(games).map(b => (
              <li key={b.label} className="flex flex-col items-center" title={b.earned ? b.label : `${b.label} (locked)`}>
                <span className={`grid h-16 w-14 place-items-center bg-gradient-to-b from-[#7FB8FF] to-[#3D7BFE] [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)] ${b.earned ? '' : 'opacity-35 grayscale'}`}>
                  <Img3D name={b.art} size={34} className="!drop-shadow-none" />
                </span>
                <span className="mt-1 text-[11px] font-semibold">{b.label}<span className="sr-only">{b.earned ? ', earned' : ', locked'}</span></span>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <form onSubmit={saveProfile} className="card space-y-4 p-6 sm:p-8">
            <h2 className="text-[22px] font-bold">Profile details</h2>
            <p className="-mt-2 break-all text-[14px] text-muted">{user?.email}</p>
            <Field label="Display name" htmlFor="pname">
              <input id="pname" required minLength={2} className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Institution" htmlFor="inst">
                <input id="inst" className="input" value={form.institution} onChange={e => setForm(f => ({ ...f, institution: e.target.value }))} />
              </Field>
              <Field label="Department" htmlFor="pdept">
                <input id="pdept" className="input" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} />
              </Field>
              <Field label="Skill level" htmlFor="skill">
                <select id="skill" className="input" value={form.skillLevel} onChange={e => setForm(f => ({ ...f, skillLevel: e.target.value }))}>
                  <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                </select>
              </Field>
              <Field label="Photo URL" htmlFor="avatar">
                <input id="avatar" type="url" className="input" placeholder="https://…" value={form.avatarUrl} onChange={e => setForm(f => ({ ...f, avatarUrl: e.target.value }))} />
              </Field>
            </div>
            <button className="btn-violet w-full" disabled={busy === 'profile'}>{busy === 'profile' ? <Spinner /> : 'Save profile'}</button>
          </form>

          <form onSubmit={savePassword} className="card space-y-4 p-6 sm:p-8">
            <h2 className="text-[22px] font-bold">Change password</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Current password" htmlFor="cur">
                <input id="cur" type="password" required autoComplete="current-password" className="input" value={pw.currentPassword} onChange={e => setPw(p => ({ ...p, currentPassword: e.target.value }))} />
              </Field>
              <Field label="New password" htmlFor="new">
                <input id="new" type="password" required minLength={8} autoComplete="new-password" className="input" value={pw.newPassword} onChange={e => setPw(p => ({ ...p, newPassword: e.target.value }))} />
              </Field>
            </div>
            <button className="btn-dark w-full" disabled={busy === 'password'}>{busy === 'password' ? <Spinner /> : 'Change password'}</button>
          </form>

          <button onClick={() => { signOut(); navigate('/'); }} className="btn-danger w-full"><LogOut className="h-5 w-5" aria-hidden /> Log out</button>
        </div>
      </div>
    </main>
  );
}
