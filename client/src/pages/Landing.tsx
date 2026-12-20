import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronsUp, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { InstallApp } from '../components/InstallApp';
import { Logo } from '../components/Logo';
import { Art, Avatar, Img3D } from '../components/three';

const STEPS: { n: number; art: Art; tile: string; title: string; text: string }[] = [
  { n: 1, art: 'memo', tile: 'from-[#FFE27A] to-[#FFB648]', title: 'Write your quiz', text: 'Type questions or let AI draft them' },
  { n: 2, art: 'phone', tile: 'from-[#9BE7FF] to-[#4C8DFF]', title: 'Share the PIN', text: 'Players join from any phone' },
  { n: 3, art: 'trophy', tile: 'from-[#C9A4FF] to-[#8B45FF]', title: 'Crown a winner', text: 'Fast, correct answers score most' },
];

const FEATURES: { art: Art; bg: string; title: string; text: string; dark?: boolean }[] = [
  { art: 'robot', bg: 'from-[#5EE7B0] to-[#22B07D]', title: 'AI writer', text: 'Drafts questions on any topic' },
  { art: 'bolt', bg: 'from-[#FF8A7A] to-[#F0444F]', title: 'Speed points', text: 'Up to 1,000 per question' },
  { art: 'trophy', bg: '', title: 'Live leaderboard', text: 'Rankings after every question, then a podium for the top three', dark: true },
  { art: 'fire', bg: 'from-[#7FD3FF] to-[#3D7BFE]', title: 'Streak bonus', text: 'Up to 250 extra points' },
  { art: 'satellite', bg: 'from-[#FFB443] to-[#F2771E]', title: 'Bad Wi-Fi proof', text: 'Answers resend on their own' },
];

const PLAYERS = ['CloudNinja', 'Zainab A.', 'Tunde B.'];

export default function Landing() {
  const [pin, setPin] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const reduce = useReducedMotion();

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim().length === 6) navigate(`/join?pin=${pin.trim()}`);
  };

  // One orchestrated entrance: the headline rises, then the 3D props drop in from the sides.
  const enter = (delay: number, x = 0) => reduce ? {} : {
    initial: { opacity: 0, y: 40, x },
    animate: { opacity: 1, y: 0, x: 0 },
    transition: { type: 'spring' as const, stiffness: 90, damping: 16, delay },
  };

  return (
    <main className="overflow-hidden bg-bg">
      {/* ---------------- Hero ---------------- */}
      <section className="grid-bg relative text-white" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 88%, 0 100%)' }}>
        <header className="relative z-20 mx-auto flex h-20 max-w-6xl items-center justify-between px-4">
          <Logo light />
          <nav aria-label="Main" className="hidden items-center gap-8 text-[14px] font-medium text-white/80 md:flex">
            <Link to="/join" className="hover:text-white">Join a game</Link>
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#hosts" className="hover:text-white">For hosts</a>
          </nav>
          <div className="flex items-center gap-3">
            {user
              ? <Link to="/dashboard" className="btn-light btn-sm">My quizzes</Link>
              : <><Link to="/login" className="hidden text-[14px] font-medium text-white/85 hover:text-white sm:inline">Log in</Link>
                  <Link to="/register" className="btn-light btn-sm">Sign up</Link></>}
          </div>
        </header>

        <div className="relative mx-auto max-w-6xl px-4 pb-32 pt-10 text-center sm:pb-48 sm:pt-16">
          {/* side props, like the characters flanking the reference headline */}
          <motion.div {...enter(0.35, -60)} className="absolute -left-6 top-24 hidden md:block lg:left-0">
            <Img3D name="controller" size={210} className="-rotate-[18deg]" />
          </motion.div>
          <motion.div {...enter(0.45, 60)} className="absolute -right-6 top-16 hidden md:block lg:right-0">
            <Img3D name="trophy" size={220} className="rotate-[12deg]" />
          </motion.div>
          <Img3D name="rocket" size={70} float className="absolute left-[22%] top-6 hidden lg:block" />
          <Img3D name="sparkles" size={56} float delay={1.4} className="absolute right-[24%] top-[52%] hidden lg:block" />
          <Img3D name="coin" size={52} float delay={0.8} className="absolute bottom-48 left-[16%] hidden md:block" />

          <motion.h1 {...enter(0)} className="relative font-display text-[64px] uppercase leading-[0.92] sm:text-[104px] lg:text-[128px]">
            Quiz night<br />for builders
          </motion.h1>
          <motion.p {...enter(0.12)} className="mx-auto mt-5 max-w-md text-[15px] font-medium text-white/80">
            Live quiz battles for AWS Student Builder Group BUK. Answer on your phone, beat the clock, top the board.
          </motion.p>

          <motion.form {...enter(0.2)} onSubmit={join} aria-label="Join a game"
            className="relative mx-auto mt-8 flex max-w-sm items-center gap-2 rounded-full bg-white p-1.5 shadow-lift">
            <input value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric" autoComplete="off" placeholder="Enter game PIN" aria-label="Game PIN"
              className="min-w-0 flex-1 rounded-full bg-transparent px-4 text-center text-[18px] font-bold tracking-[0.25em] text-ink outline-none placeholder:text-[15px] placeholder:font-medium placeholder:tracking-normal placeholder:text-muted focus-visible:ring-2 focus-visible:ring-violet" />
            <button className="btn-dark btn-sm !min-h-[44px] !px-6" disabled={pin.length !== 6}>Join</button>
          </motion.form>

          <motion.div {...enter(0.28)} className="relative mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link to={user ? '/quiz/new' : '/register'} className="btn-light btn-sm">Host a quiz</Link>
            <a href="#how" className="inline-flex items-center gap-2.5 text-[14px] font-semibold">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink"><Play className="h-4 w-4 fill-current" aria-hidden /></span>
              See how it works
            </a>
          </motion.div>
          <div className="relative mt-4 flex justify-center"><InstallApp /></div>

          <p className="outline-text pointer-events-none absolute inset-x-0 -bottom-2 select-none font-display text-[88px] uppercase leading-none sm:text-[150px]" aria-hidden>
            Let's play
          </p>
        </div>
      </section>

      {/* ---------------- Ticker ---------------- */}
      <div className="relative z-10 -mt-12 overflow-hidden bg-[#F2F2F4] py-3 text-ink dark:bg-surface dark:text-white" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-[26px] uppercase">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="flex items-center gap-10"><span className="h-2.5 w-2.5 rounded-full bg-current" />Let's play</span>
          ))}
        </div>
      </div>

      {/* ---------------- How it works ---------------- */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-6 px-4 pt-20">
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[36px] bg-gradient-to-br from-[#FFF7A6] to-[#CDEB7C] px-6 py-10 text-ink sm:px-10">
            <h2 className="text-center text-[32px] font-bold leading-tight sm:text-[40px]">Run a game in three steps</h2>
            <ol className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-6">
              {STEPS.map(s => (
                <li key={s.n} className="flex flex-col items-center text-center">
                  <div className="relative">
                    <span className="absolute -left-9 -top-4 z-10 font-display text-[92px] leading-none text-blue [-webkit-text-stroke:4px_white] [paint-order:stroke]" aria-hidden>{s.n}</span>
                    <div className={`grid h-32 w-32 rotate-[-4deg] place-items-center rounded-[30px] bg-gradient-to-br ${s.tile} shadow-lift ring-[5px] ring-white`}>
                      <Img3D name={s.art} size={88} />
                    </div>
                  </div>
                  <h3 className="mt-6 text-[19px] font-bold"><span className="sr-only">Step {s.n}: </span>{s.title}</h3>
                  <p className="mt-1 text-[14px] text-ink/70">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#E9FBC9] to-[#B5EE7F] px-6 py-10 text-ink sm:px-10">
            <h2 className="text-center text-[32px] font-bold leading-tight sm:text-[40px]">Bring the whole room</h2>
            <p className="mt-2 text-center text-[14px] text-ink/70">No app or account needed to play</p>
            <div className="relative mt-10 grid grid-cols-3 gap-3">
              {PLAYERS.map((name, i) => (
                <motion.div key={name} whileHover={reduce ? undefined : { y: -6 }}
                  className={`flex flex-col items-center rounded-[22px] bg-white px-2 pb-4 pt-5 shadow-soft ${i === 1 ? 'translate-y-4' : ''}`}>
                  <Avatar name={name} size={60} />
                  <span className="mt-2 w-full truncate text-center text-[13px] font-semibold">{name}</span>
                  <ChevronsUp className="mt-1 h-4 w-4 text-blue" aria-hidden />
                </motion.div>
              ))}
              <div className="absolute -top-8 right-0 flex rotate-[8deg] items-center gap-2 rounded-[20px] bg-white px-3 py-2 shadow-lift">
                <Avatar name="Grace O." size={40} />
                <span className="text-[13px] font-semibold leading-tight">Grace O.<br /><span className="font-normal text-ink/60">just joined</span></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Features carousel ---------------- */}
      <section className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className="text-[28px] font-bold sm:text-[34px]">Everything a quiz night needs</h2>
        <ul className="-mx-4 mt-16 flex snap-x snap-mandatory items-end gap-5 overflow-x-auto px-4 pb-6 pt-10 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {FEATURES.map(f => (
            <li key={f.title}
              className={`relative flex w-[220px] shrink-0 snap-center flex-col rounded-[30px] px-5 pb-6 pt-20 text-white lg:w-auto
                ${f.dark ? 'min-h-[300px] bg-[#1D1A2B] shadow-lift' : `min-h-[230px] bg-gradient-to-br ${f.bg} shadow-soft`}`}>
              <Img3D name={f.art} size={f.dark ? 120 : 96} className={`absolute left-1/2 -translate-x-1/2 ${f.dark ? '-top-14' : '-top-10'}`} />
              <h3 className={`mt-auto font-bold ${f.dark ? 'text-[24px]' : 'text-[19px]'}`}>{f.title}</h3>
              <p className="mt-1 text-[14px] text-white/80">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- Pass-style call to action ---------------- */}
      <section id="hosts" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-20">
        <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.3fr]">
          <h2 className="font-display text-[60px] uppercase leading-[0.95] sm:text-[76px]">
            Free for<br /><span className="text-transparent [-webkit-text-stroke:2px_rgb(var(--text))]">every session</span>
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#6F8CFF] to-[#3D5AFE] p-6 text-white">
              <Img3D name="phone" size={96} className="absolute -right-3 -top-2 rotate-12" />
              <p className="text-[13px] font-semibold text-white/80">Players</p>
              <p className="mt-1 font-display text-[44px] uppercase leading-none">No account</p>
              <Link to="/join" className="btn-light btn-sm mt-8">Join a game</Link>
            </div>
            <div className="relative overflow-hidden rounded-[28px] bg-[#1D1A2B] p-6 text-white">
              <Img3D name="crown" size={96} className="absolute -right-3 -top-2 -rotate-12" />
              <p className="text-[13px] font-semibold text-white/70">Hosts</p>
              <p className="mt-1 font-display text-[44px] uppercase leading-none">Free sign-up</p>
              <Link to={user ? '/dashboard' : '/register'} className="btn-violet btn-sm mt-8">{user ? 'Go to my quizzes' : 'Create an account'}</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-[13px] text-muted">
          <Logo size={32} />
          <p>3D illustrations: Microsoft Fluent Emoji (MIT licence).</p>
        </div>
      </footer>
    </main>
  );
}
