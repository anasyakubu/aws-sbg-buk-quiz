import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Wifi, Sparkles, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { InstallApp } from '../components/InstallApp';
import { Nimbus, Sticker, Coin, Planet, Trophy, Squiggle, AnswerGlyph, answerStyle } from '../components/art';

const DEMO_OPTIONS = ['Amazon S3', 'Amazon EC2', 'AWS Lambda', 'Amazon RDS'];

export default function Landing() {
  const [pin, setPin] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const reduce = useReducedMotion();

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim().length === 6) navigate(`/join?pin=${pin.trim()}`);
  };

  // A single orchestrated entrance: stickers pop in around the demo phone.
  const pop = (delay: number) => reduce ? {} : {
    initial: { scale: 0, rotate: -20, opacity: 0 },
    animate: { scale: 1, rotate: 0, opacity: 1 },
    transition: { type: 'spring' as const, stiffness: 260, damping: 14, delay },
  };

  return (
    <main className="overflow-hidden">
      {/* ---------------- Hero ---------------- */}
      <section className="dots relative">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-16 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-24">
          <div>
            <p className="pill mb-5 -rotate-2 bg-sun">
              <Sticker shape="spark" size={16} shadow={false} fill="#fff" strokeWidth={4} /> Made for AWS Student Builder Group BUK
            </p>
            <h1 className="font-display text-[44px] font-extrabold leading-[0.95] sm:text-6xl lg:text-[76px]">
              Quiz night for cloud builders.
            </h1>
            <Squiggle className="mt-3 h-4 w-56 text-violet" color="#8A4DFF" />
            <p className="mt-5 max-w-lg text-[18px] leading-relaxed text-muted">
              Host a live quiz on the big screen. Everyone answers from their phone, races the clock, and climbs the leaderboard.
            </p>

            <form onSubmit={join} aria-label="Join a game" className="mt-8 flex max-w-md items-stretch gap-2 rounded-[22px] border-2 border-line bg-surface p-2 shadow-pop">
              <input
                value={pin}
                onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                inputMode="numeric" autoComplete="off" placeholder="Game PIN" aria-label="Game PIN"
                className="min-w-0 flex-1 rounded-2xl bg-transparent px-3 text-center font-display text-2xl font-extrabold tracking-[0.3em] outline-none placeholder:tracking-normal placeholder:text-muted/60 focus-visible:ring-4 focus-visible:ring-violet/30"
              />
              <button className="btn-primary" disabled={pin.length !== 6}>Join</button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              {user
                ? <Link to="/dashboard" className="btn-grape">Go to my quizzes</Link>
                : <><Link to="/register" className="btn-grape">Host a quiz</Link><Link to="/login" className="text-[15px] font-bold underline decoration-2 underline-offset-4 hover:decoration-violet">I have an account</Link></>}
              <InstallApp />
            </div>
          </div>

          {/* Illustration stage */}
          <div className="relative mx-auto h-[430px] w-full max-w-[460px] sm:h-[500px]" aria-hidden>
            <motion.div {...pop(0.35)} className="absolute left-0 top-4"><span className="block animate-float" style={{ ['--r' as string]: '-12deg' }}><Sticker shape="star" size={58} /></span></motion.div>
            <motion.div {...pop(0.5)} className="absolute right-2 top-0"><Planet size={86} className="animate-float" style={{ animationDelay: '1s' }} /></motion.div>
            <motion.div {...pop(0.6)} className="absolute bottom-16 left-0"><Coin size={54} className="animate-float" style={{ animationDelay: '0.6s' }} /></motion.div>
            <motion.div {...pop(0.7)} className="absolute right-0 top-48"><Sticker shape="bolt" size={50} fill="#FF8A5B" /></motion.div>
            <motion.div {...pop(0.8)} className="absolute bottom-2 right-24"><Sticker shape="heart" size={40} fill="#FF7A9A" /></motion.div>

            {/* Demo phone (outer div centres it; the motion element owns its own transform) */}
            <div className="absolute left-1/2 top-6 -translate-x-1/2">
            <motion.div
              initial={reduce ? false : { y: 40, rotate: 0, opacity: 0 }}
              animate={{ y: 0, rotate: 4, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 16 }}
              className="game-bg w-[250px] rounded-[36px] border-[3px] border-ink p-3 shadow-pop-lg sm:w-[270px]">
              <div className="flex items-center justify-between px-1 pb-2 text-[12px] font-bold">
                <span>3 of 10</span>
                <span className="rounded-full border-2 border-ink bg-white px-2 py-0.5 text-ink">0:14</span>
              </div>
              <div className="mb-2 h-2.5 overflow-hidden rounded-full border-2 border-ink bg-white/20"><div className="h-full w-[30%] bg-mint" /></div>
              <div className="rounded-2xl border-2 border-ink bg-white p-3 text-ink">
                <p className="text-[11px] font-bold text-muted">Cloud basics</p>
                <p className="mt-1 font-display text-[15px] font-extrabold leading-tight">Which service runs code without managing servers?</p>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {DEMO_OPTIONS.map((o, i) => (
                  <div key={o} className={`flex min-h-[64px] flex-col justify-between rounded-2xl border-2 border-ink p-2 text-[12px] font-extrabold ${answerStyle(i).bg} ${answerStyle(i).text} ${i === 2 ? 'ring-4 ring-white' : ''}`}>
                    <AnswerGlyph index={i} size={18} />
                    {o}
                  </div>
                ))}
              </div>
            </motion.div>
            </div>

            <motion.div
              initial={reduce ? false : { y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 160, damping: 12, delay: 0.25 }}
              className="absolute -bottom-2 left-2 sm:left-0">
              <Nimbus mood="cheer" size={190} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ---------------- Tape band ---------------- */}
      <div className="relative z-10 -my-4 -rotate-2 border-y-[3px] border-ink bg-grape py-3 text-white">
        <div className="flex items-center justify-center gap-6 whitespace-nowrap font-display text-xl font-extrabold sm:text-2xl">
          {['Create', 'Share the PIN', 'Play', 'Win', 'Create', 'Share the PIN', 'Play'].map((w, i) => (
            <span key={i} className={`flex items-center gap-6 ${i > 3 ? 'hidden lg:flex' : ''} ${i > 2 ? 'max-sm:hidden' : ''}`}>
              {w}<Sticker shape="star" size={22} shadow={false} fill="#FFC233" />
            </span>
          ))}
        </div>
      </div>

      {/* ---------------- How a game runs (a real sequence) ---------------- */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-24">
        <h2 className="max-w-xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">From idea to podium in three moves</h2>
        <ol className="mt-16 grid gap-x-6 gap-y-20 md:grid-cols-3">
          {[
            { n: 1, color: 'bg-sun', title: 'Write or generate', text: 'Type your own questions, or give the AI a topic and get an editable draft in seconds.', art: <Nimbus mood="think" size={170} /> },
            { n: 2, color: 'bg-[#3DD6C4]', title: 'Share the PIN', text: 'Put the lobby on the projector. Players scan the QR code or type the six-digit PIN.', art: <div className="rotate-[-6deg] whitespace-nowrap rounded-2xl border-[3px] border-ink bg-white px-5 py-3 font-display text-4xl font-extrabold tracking-[0.15em] text-ink shadow-pop-ink">482 913</div> },
            { n: 3, color: 'bg-[#FF8A5B]', title: 'Race the clock', text: 'Faster correct answers score more. Streaks add bonus points. The top three take the podium.', art: <div className="flex items-end gap-1"><Trophy size={84} /><Nimbus mood="cool" size={130} /></div> },
          ].map(step => (
            <li key={step.n} className={`relative rounded-[28px] border-[3px] border-ink ${step.color} px-6 pb-7 pt-24 text-ink shadow-pop-ink`}>
              <div className="absolute -top-14 left-1/2 flex h-32 -translate-x-1/2 items-end justify-center">{step.art}</div>
              <span className="absolute left-5 top-4 grid h-10 w-10 place-items-center rounded-full border-[3px] border-ink bg-white font-display text-lg font-extrabold">{step.n}</span>
              <h3 className="font-display text-2xl font-extrabold">{step.title}</h3>
              <p className="mt-2 text-[16px] font-medium leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------- Strengths ---------------- */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="game-bg grid gap-8 rounded-[32px] border-[3px] border-ink p-7 shadow-pop-lg sm:p-10 lg:grid-cols-[auto_1fr] lg:items-center">
          <div className="mx-auto"><Nimbus mood="wow" size={200} body="#E9E1FF" /></div>
          <div>
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Built for a full lecture hall</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-3">
              {[
                { icon: Sparkles, title: 'AI question writer', text: 'Draft a quiz on any topic with Claude or OpenAI, then edit every question.' },
                { icon: Zap, title: 'Speed scoring', text: 'Up to 1,000 points per question, plus up to 250 for streaks.' },
                { icon: Wifi, title: 'Survives bad Wi-Fi', text: 'Answers are saved on the phone and re-sent, so a dropped signal keeps your score.' },
              ].map(f => (
                <li key={f.title}>
                  <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-ink bg-sun text-ink"><f.icon className="h-5 w-5" aria-hidden /></span>
                  <h3 className="mt-3 font-display text-lg font-extrabold">{f.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-white/80">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- Closing call ---------------- */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        <div className="relative flex flex-col items-start gap-5 overflow-hidden rounded-[32px] border-[3px] border-ink bg-sun p-8 text-ink shadow-pop-ink sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Got a session this week?</h2>
            <p className="mt-2 max-w-md text-[17px] font-medium">Set up a quiz in a few minutes and run it straight from your laptop.</p>
            <Link to={user ? '/quiz/new' : '/register'} className="btn-grape mt-6">{user ? 'Create a quiz' : 'Create a free account'}</Link>
          </div>
          <Nimbus mood="wave" size={180} className="self-end sm:self-auto" />
        </div>
      </section>
    </main>
  );
}
