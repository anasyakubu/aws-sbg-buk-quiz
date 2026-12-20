import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Alert, Field, Spinner } from '../components/ui';
import { GoogleButton } from '../components/GoogleButton';
import { AuthShell } from '../components/AuthShell';
import { googleErrorMessage } from '../lib/authErrors';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const googleError = googleErrorMessage(params.get('error'));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { token, user } = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: email.trim().toLowerCase(), password }) }, false);
      signIn(token, user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to create and host quizzes." mood="wave" caption="Your quizzes are right where you left them."
      footer={<>New here? <Link to="/register" className="font-bold text-text underline decoration-violet decoration-2 underline-offset-4">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        {googleError && <Alert>{googleError}</Alert>}
        <Field label="Email" htmlFor="email">
          <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={e => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" htmlFor="password">
          <input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={e => setPassword(e.target.value)} />
        </Field>
        {error && <Alert>{error}</Alert>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : 'Sign in'}</button>
        <Divider />
        <GoogleButton />
      </form>
    </AuthShell>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 text-[13px] font-bold text-muted" aria-hidden>
      <span className="h-0.5 flex-1 bg-line/15" />or<span className="h-0.5 flex-1 bg-line/15" />
    </div>
  );
}
