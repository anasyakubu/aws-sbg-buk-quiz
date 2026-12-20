import { ReactNode } from 'react';
import { Art, Img3D } from './three';

/** Floating 3D "app tile", as in the modular-interfaces reference. */
function Tile({ art, className, dark = false }: { art: Art; className: string; dark?: boolean }) {
  return (
    <div className={`absolute hidden h-24 w-24 place-items-center rounded-[26px] shadow-lift lg:grid ${dark ? 'bg-ink' : 'bg-surface'} ${className}`} aria-hidden>
      <Img3D name={art} size={64} />
    </div>
  );
}

/** Cursor tag with a name, as in the portfolio reference. */
function Cursor({ label, color, className }: { label: string; color: string; className: string }) {
  return (
    <div className={`absolute hidden items-start gap-1 lg:flex ${className}`} aria-hidden>
      <svg width="18" height="18" viewBox="0 0 18 18" style={{ color }}><path d="M2 2 L16 8 L9 10 L7 16 Z" fill="currentColor" /></svg>
      <span className="mt-3 rounded-full px-2.5 py-1 text-[12px] font-semibold text-white" style={{ background: color }}>{label}</span>
    </div>
  );
}

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <main className="dot-bg relative min-h-[calc(100dvh-72px)] overflow-hidden px-4 pb-16 pt-10 sm:pt-14">
      <Tile art="controller" className="left-[8%] top-[14%] -rotate-6" dark />
      <Tile art="trophy" className="right-[9%] top-[10%] rotate-6" />
      <Tile art="rocket" className="bottom-[14%] left-[12%] rotate-3" />
      <Tile art="brain" className="bottom-[18%] right-[11%] -rotate-6" dark />
      <Cursor label="Zainab" color="#8B45FF" className="left-[22%] top-[44%]" />
      <Cursor label="Tunde" color="#FF8A3D" className="right-[22%] top-[34%]" />

      <div className="relative mx-auto w-full max-w-[420px]">
        <div className="text-center">
          <h1 className="text-[34px] font-bold leading-tight">{title}</h1>
          <p className="mt-2 text-[15px] text-muted">{subtitle}</p>
        </div>
        <div className="card mt-8 p-6 sm:p-8">{children}</div>
        {footer && <p className="mt-6 text-center text-[14px] text-muted">{footer}</p>}
      </div>
    </main>
  );
}
