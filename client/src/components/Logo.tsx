import LogoImg from '../assets/logo.jpeg';

export function Logo({ size = 40, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src={LogoImg} alt="" width={size} height={size}
        className="-rotate-3 rounded-xl border-2 border-ink object-cover shadow-pop-ink" />
      <span className="leading-none">
        <span className={`block font-display text-[19px] font-extrabold tracking-tight ${light ? 'text-white' : ''}`}>BUK Quiz</span>
        <span className={`mt-0.5 hidden text-[12px] font-semibold sm:block ${light ? 'text-white/70' : 'text-muted'}`}>AWS Student Builder Group</span>
      </span>
    </span>
  );
}
