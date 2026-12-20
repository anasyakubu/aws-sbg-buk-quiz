import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { joinLive } from '../lib/live';
import { getPlayerId } from '../lib/player';
import { useAuth } from '../context/AuthContext';
import { Alert, Spinner } from '../components/ui';
import { Img3D, Avatar } from '../components/three';
import { StackCard } from '../components/game';

export default function Join() {
  const [params] = useSearchParams();
  const [pin, setPin] = useState(() => (params.get('pin') || '').replace(/\D/g, '').slice(0, 6));
  const [name, setName] = useState(() => localStorage.getItem('nickname') || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const reduce = useReducedMotion();
  const preview = (name || user?.name || '').trim();

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const cleanPin = pin.trim();
    const nickname = (name || user?.name || '').trim().slice(0, 24);
    if (!/^\d{6}$/.test(cleanPin)) return setError('Enter the 6-digit game PIN shown on the big screen.');
    if (!nickname) return setError('Pick a nickname so everyone knows who you are.');
    setBusy(true);
    setError('');
    try {
      await joinLive(cleanPin, getPlayerId(), nickname);
      localStorage.setItem('nickname', nickname);
      navigate(`/play/${cleanPin}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join. Check the PIN and try again.');
    } finally { setBusy(false); }
  };

  return (
    <main className="quiz-bg safe-bottom flex min-h-dvh flex-col overflow-hidden">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-6">
        <header className="flex items-center justify-between">
          <Link to="/" className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 hover:bg-white/20" aria-label="Back to home"><ArrowLeft className="h-6 w-6" /></Link>
          <span className="text-[17px] font-semibold">Join a game</span>
          <span className="h-12 w-12" aria-hidden />
        </header>

        <div className="relative mt-10 flex justify-center">
          <Img3D name="controller" size={150} className="rotate-[-10deg]" />
          <Img3D name="sparkles" size={44} float className="absolute right-12 top-0" />
        </div>

        <motion.form onSubmit={join} noValidate className="mt-2"
          initial={reduce ? false : { y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 20 }}>
          <StackCard>
            <p className="text-[15px] text-[#A9A5B8]">Get ready</p>
            <h1 className="mt-1 text-[26px] font-bold leading-tight">Enter the PIN on the big screen</h1>

            <label htmlFor="pin" className="sr-only">Game PIN</label>
            <input id="pin" inputMode="numeric" autoComplete="off" autoFocus={!pin} placeholder="000 000"
              className="mt-5 w-full rounded-[22px] border-2 border-[#ECE8F3] bg-white px-4 py-4 text-center text-[32px] font-bold tracking-[0.3em] text-ink outline-none placeholder:text-[#D9D4E5] focus:border-violet"
              value={pin} onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }} />

            <label htmlFor="nick" className="mt-5 block text-[14px] font-semibold">Your nickname</label>
            <div className="mt-2 flex items-center gap-3 rounded-[22px] border-2 border-[#ECE8F3] bg-white py-2 pl-2 pr-4 focus-within:border-violet">
              <Avatar name={preview || '?'} size={44} />
              <input id="nick" maxLength={24} autoFocus={Boolean(pin)} autoComplete="nickname"
                className="min-w-0 flex-1 bg-transparent py-2 text-[17px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-[#A9A5B8]"
                placeholder={user?.name || 'e.g. CloudNinja'} value={name} onChange={e => { setName(e.target.value); setError(''); }} />
            </div>
            <p className="mt-2 text-[12px] text-[#A9A5B8]">Your animal avatar comes from your nickname.</p>

            {error && <Alert className="mt-4">{error}</Alert>}
          </StackCard>

          <button className="btn-go mx-auto mt-8 flex w-full max-w-[300px]" disabled={busy}>{busy ? <Spinner /> : "Let's play"}</button>
        </motion.form>
        <p className="mt-6 pb-6 text-center text-[13px] text-white/75">If your connection drops, open this page again. Your score is kept.</p>
      </div>
    </main>
  );
}
