import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { joinLive } from '../lib/live';
import { getPlayerId } from '../lib/player';
import { useAuth } from '../context/AuthContext';
import { Alert, Spinner } from '../components/ui';
import { Logo } from '../components/Logo';
import { Nimbus, Sticker, Coin, Planet } from '../components/art';

export default function Join() {
  const [params] = useSearchParams();
  const [pin, setPin] = useState(() => (params.get('pin') || '').replace(/\D/g, '').slice(0, 6));
  const [name, setName] = useState(() => localStorage.getItem('nickname') || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const reduce = useReducedMotion();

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
    <main className="game-bg safe-bottom relative flex min-h-dvh flex-col overflow-hidden px-4 pt-5">
      <Link to="/" className="relative z-10 self-start rounded-xl" aria-label="BUK Quiz home"><Logo light /></Link>

      {/* background props */}
      <Sticker shape="star" size={54} className="absolute left-[8%] top-[22%] rotate-12 opacity-90" />
      <Planet size={90} className="absolute right-[6%] top-[14%] hidden animate-float sm:block" />
      <Coin size={50} className="absolute bottom-[14%] left-[10%] hidden animate-float sm:block" style={{ animationDelay: '1.2s' }} />
      <Sticker shape="bolt" size={46} fill="#FF8A5B" className="absolute bottom-[20%] right-[12%] -rotate-12" />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center pb-10 pt-24">
        <motion.form onSubmit={join} noValidate
          initial={reduce ? false : { y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          className="relative rounded-[30px] border-[3px] border-ink bg-white p-6 pt-14 text-ink shadow-pop-lg sm:p-8 sm:pt-16">
          <div className="absolute -top-[92px] left-1/2 -translate-x-1/2"><Nimbus mood={busy ? 'wow' : 'wave'} size={160} /></div>
          <h1 className="text-center font-display text-3xl font-extrabold">Join the game</h1>

          <label htmlFor="pin" className="mt-6 block text-[14px] font-bold">Game PIN</label>
          <input id="pin" inputMode="numeric" autoComplete="off" autoFocus={!pin} placeholder="000000"
            className="mt-1.5 w-full rounded-2xl border-[3px] border-ink bg-lilac px-3 py-3 text-center font-display text-4xl font-extrabold tracking-[0.25em] outline-none placeholder:text-ink/20 focus:ring-4 focus:ring-violet/40"
            value={pin} onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }} />

          <label htmlFor="nick" className="mt-5 block text-[14px] font-bold">Nickname</label>
          <input id="nick" maxLength={24} autoFocus={Boolean(pin)} autoComplete="nickname"
            className="mt-1.5 w-full rounded-2xl border-[3px] border-ink bg-white px-4 py-3 text-lg font-bold outline-none placeholder:font-medium placeholder:text-ink/35 focus:ring-4 focus:ring-violet/40"
            placeholder={user?.name || 'e.g. CloudNinja'} value={name} onChange={e => { setName(e.target.value); setError(''); }} />

          {error && <div className="mt-4"><Alert className="!border-ink !text-ink">{error}</Alert></div>}

          <button className="btn-primary mt-6 w-full !border-ink !text-lg !shadow-pop-ink" disabled={busy}>
            {busy ? <Spinner /> : "Let's play"}
          </button>
        </motion.form>
        <p className="mt-5 text-center text-[14px] font-medium text-white/80">
          If your connection drops mid-game, open this page again. Your score is kept.
        </p>
      </div>
    </main>
  );
}
