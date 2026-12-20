import LogoImg from '../assets/logo.jpeg';

export function Logo({ size = 40, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src={LogoImg} alt="" width={size} height={size} className="rounded-xl object-cover" />
      <span className="leading-none">
        <span className={`block text-[17px] font-bold tracking-tight ${light ? 'text-white' : ''}`}>BUK Quiz</span>
        <span className={`mt-1 hidden text-[11px] font-medium sm:block ${light ? 'text-white/65' : 'text-muted'}`}>AWS Student Builder Group</span>
      </span>
    </span>
  );
}
