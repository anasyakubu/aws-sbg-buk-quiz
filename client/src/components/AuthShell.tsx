import { ReactNode } from 'react';
import { Nimbus, Sticker, Coin, Mood } from './art';

/** Two-panel layout for sign-in and sign-up: the form on the left, a mascot scene on the right. */
export function AuthShell({ title, subtitle, children, footer, mood = 'wave', caption }: {
  title: string; subtitle: string; children: ReactNode; footer?: ReactNode; mood?: Mood; caption: string;
}) {
  return (
    <main className="dots min-h-[calc(100dvh-72px)] px-4 py-10">
      <div className="mx-auto grid max-w-5xl items-stretch gap-8 lg:grid-cols-[1fr_0.9fr]">
        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-4xl font-extrabold">{title}</h1>
          <p className="mt-2 text-[16px] text-muted">{subtitle}</p>
          <div className="card mt-7 p-6 sm:p-7">{children}</div>
          {footer && <p className="mt-6 text-center text-[15px] text-muted">{footer}</p>}
        </div>
        <div className="game-bg relative hidden overflow-hidden rounded-[32px] border-[3px] border-ink shadow-pop-lg lg:flex lg:flex-col lg:items-center lg:justify-center lg:p-10" aria-hidden>
          <Sticker shape="star" size={52} className="absolute left-8 top-10 rotate-12" />
          <Coin size={48} className="absolute right-10 top-16 animate-float" />
          <Sticker shape="bolt" size={44} fill="#FF8A5B" className="absolute bottom-24 right-12" />
          <Sticker shape="heart" size={36} fill="#FF7A9A" className="absolute bottom-16 left-12" />
          <div className="animate-float"><Nimbus mood={mood} size={230} /></div>
          <p className="mt-6 max-w-xs text-center font-display text-2xl font-extrabold leading-tight">{caption}</p>
        </div>
      </div>
    </main>
  );
}
