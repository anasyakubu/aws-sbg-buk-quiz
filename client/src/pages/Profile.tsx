import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogOut } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Field, Spinner } from '../components/ui';
import { Avatar, Sticker } from '../components/art';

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

  return (
    <main className="dots min-h-[calc(100dvh-72px)]">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <section className="game-bg relative flex items-center gap-5 overflow-hidden rounded-[32px] border-[3px] border-ink p-6 shadow-pop-lg sm:p-8">
          <Sticker shape="star" size={36} className="absolute right-6 top-5" />
          <Sticker shape="cloud" size={44} fill="#fff" className="absolute bottom-4 right-20 hidden sm:block" />
          <span className="relative shrink-0">
            {form.avatarUrl
              ? <img src={form.avatarUrl} alt="" className="h-20 w-20 rounded-full border-[3px] border-ink object-cover shadow-pop-ink" />
              : <Avatar name={user?.name || '?'} size={80} className="!border-[3px] shadow-pop-ink" />}
          </span>
          <div className="relative min-w-0">
            <h1 className="break-words font-display text-3xl font-extrabold">{user?.name}</h1>
            <p className="break-all text-white/75">{user?.email}</p>
          </div>
        </section>

        <form onSubmit={saveProfile} className="card mt-7 space-y-4 p-6 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold">Profile</h2>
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
          <button className="btn-primary w-full" disabled={busy === 'profile'}>{busy === 'profile' ? <Spinner /> : 'Save profile'}</button>
        </form>

        <form onSubmit={savePassword} className="card mt-7 space-y-4 p-6 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold">Change password</h2>
          <Field label="Current password" htmlFor="cur">
            <input id="cur" type="password" required autoComplete="current-password" className="input" value={pw.currentPassword} onChange={e => setPw(p => ({ ...p, currentPassword: e.target.value }))} />
          </Field>
          <Field label="New password" htmlFor="new">
            <input id="new" type="password" required minLength={8} autoComplete="new-password" className="input" value={pw.newPassword} onChange={e => setPw(p => ({ ...p, newPassword: e.target.value }))} />
          </Field>
          <button className="btn-grape w-full" disabled={busy === 'password'}>{busy === 'password' ? <Spinner /> : 'Change password'}</button>
        </form>

        <button onClick={() => { signOut(); navigate('/'); }} className="btn-danger mt-7 w-full"><LogOut className="h-5 w-5" aria-hidden /> Sign out</button>
      </div>
    </main>
  );
}
