/**
 * 3D illustrations from Microsoft's Fluent Emoji set (MIT licence, see
 * public/3d/LICENSE-fluentui-emoji.txt), served from /public/3d.
 */
import type { CSSProperties } from 'react';

export type Art =
  | 'alarm' | 'alien' | 'bear' | 'bolt' | 'books' | 'brain' | 'bulb' | 'cat' | 'chart' | 'check' | 'cloud' | 'coin'
  | 'controller' | 'cool' | 'cross' | 'crown' | 'die' | 'dog' | 'fire' | 'fox' | 'frog' | 'gem' | 'ghost' | 'gift'
  | 'globe' | 'gradcap' | 'hamster' | 'hourglass' | 'hundred' | 'joystick' | 'koala' | 'laptop' | 'lion' | 'medal1'
  | 'medal2' | 'medal3' | 'megaphone' | 'memo' | 'monkey' | 'octopus' | 'owl' | 'panda' | 'party' | 'penguin'
  | 'pensive' | 'phone' | 'rabbit' | 'robot' | 'rocket' | 'satellite' | 'sleeping' | 'sparkles' | 'star'
  | 'starstruck' | 'thinking' | 'tiger' | 'trophy' | 'unicorn' | 'wand';

interface Props {
  name: Art;
  size?: number;
  className?: string;
  style?: CSSProperties;
  float?: boolean;
  delay?: number;
  alt?: string;
}

/** A 3D illustration. Decorative unless `alt` is given. */
export function Img3D({ name, size = 64, className = '', style, float = false, delay = 0, alt = '' }: Props) {
  return (
    <img src={`/3d/${name}.webp`} alt={alt} aria-hidden={alt ? undefined : true} width={size} height={size}
      draggable={false} decoding="async"
      className={`pointer-events-none select-none drop-shadow-[0_14px_18px_rgba(30,10,80,0.25)] ${float ? 'animate-float' : ''} ${className}`}
      style={{ width: size, height: size, animationDelay: delay ? `${delay}s` : undefined, ...style }} />
  );
}

/* Player avatars: every nickname gets a stable 3D animal on a pastel disc. */
const ANIMALS: Art[] = ['cat', 'fox', 'panda', 'monkey', 'unicorn', 'alien', 'ghost', 'frog', 'tiger', 'dog', 'penguin', 'koala', 'lion', 'owl', 'bear', 'hamster', 'rabbit', 'octopus', 'robot'];
const DISCS = ['#FFE9A8', '#D9F5FF', '#FFE0EC', '#E3DBFF', '#DFF7DA', '#FFE4D1', '#E0ECFF', '#FCE3FF'];

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function Avatar({ name, size = 44, ring, className = '' }: { name: string; size?: number; ring?: string; className?: string }) {
  const h = hash(name.trim().toLowerCase() || '?');
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`}
      style={{ width: size, height: size, background: DISCS[h % DISCS.length], boxShadow: ring ? `0 0 0 ${Math.max(3, size / 16)}px ${ring}` : undefined }} aria-hidden>
      <img src={`/3d/${ANIMALS[h % ANIMALS.length]}.webp`} alt="" draggable={false} style={{ width: size * 0.78, height: size * 0.78 }} className="translate-y-[6%]" />
    </span>
  );
}

/** Art for quiz cards, picked from the category or title so it stays the same every visit. */
export function quizArt(category: string, title: string): Art {
  const text = `${category} ${title}`.toLowerCase();
  if (/aws|cloud|serverless|s3|lambda|ec2/.test(text)) return 'cloud';
  if (/python|java|code|program|script|react|web/.test(text)) return 'laptop';
  if (/network|internet|dns|http/.test(text)) return 'globe';
  if (/ai|machine|ml|data/.test(text)) return 'robot';
  if (/security|hack|cyber/.test(text)) return 'gem';
  const pool: Art[] = ['rocket', 'controller', 'brain', 'bulb', 'books', 'die', 'joystick', 'gradcap'];
  return pool[hash(title) % pool.length];
}
