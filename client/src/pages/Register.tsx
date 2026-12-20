import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Alert, Field, Spinner } from '../components/ui';
import { GoogleButton } from '../components/GoogleButton';
import { AuthShell } from '../components/AuthShell';
import { googleErrorMessage } from '../lib/authErrors';
import { Divider } from './Login';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [params] = useSearchParams();
  const googleError = googleErrorMessage(params.get('error'));
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (form.password.length < 8) { setError('Use at least 8 characters for your password.'); return; }
    setBusy(true);
    setError('');
    const payload = { ...form, name: form.name.trim(), email: form.email.trim().toLowerCase(), department: form.department.trim() };
    try {
      const { token, user } = await api('/auth/register', { method: 'POST', body: JSON.stringify(payload) }, false);
      signIn(token, user);
      toast.success(`Welcome, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Host live quizzes for your next SBG BUK session." mood="cheer" caption="Players never need an account. Only hosts do."
      footer={<>Already registered? <Link to="/login" className="font-bold text-text underline decoration-violet decoration-2 underline-offset-4">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        {googleError && <Alert>{googleError}</Alert>}
        <Field label="Full name" htmlFor="name">
          <input id="name" required autoComplete="name" className="input" value={form.name} onChange={set('name')} />
        </Field>
        <Field label="Email" htmlFor="remail">
          <input id="remail" type="email" required autoComplete="email" className="input" value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Password" htmlFor="rpassword" hint="At least 8 characters.">
          <input id="rpassword" type="password" required minLength={8} autoComplete="new-password" className="input" value={form.password} onChange={set('password')} />
        </Field>
        <Field label="Department (optional)" htmlFor="dept">
          <input id="dept" className="input" placeholder="e.g. Computer Science" value={form.department} onChange={set('department')} />
        </Field>
        {error && <Alert>{error}</Alert>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : 'Create account'}</button>
        <Divider />
        <GoogleButton from="register" />
      </form>
    </AuthShell>
  );
}
