/**
 * Hand-built SVG illustrations for the quiz: the "Nimbus" cloud mascot in
 * several moods, plus sticker-style props (stars, bolts, coins, trophies…).
 * Everything is drawn with a chunky ink outline and an offset sticker shadow.
 */
import type { CSSProperties, ReactNode } from 'react';

const INK = '#1C1530';

export type Mood = 'happy' | 'wave' | 'cheer' | 'think' | 'sad' | 'wow' | 'sleep' | 'cool';

interface NimbusProps {
  mood?: Mood;
  size?: number;
  body?: string;
  className?: string;
  title?: string;
}

/** The cloud mascot. Body is a union of circles: an ink layer drawn thicker, then the fill on top. */
export function Nimbus({ mood = 'happy', size = 160, body = '#FFFFFF', className = '', title }: NimbusProps) {
  const parts = (
    <>
      <circle cx="70" cy="102" r="40" />
      <circle cx="112" cy="74" r="50" />
      <circle cx="158" cy="100" r="38" />
      <rect x="36" y="94" width="152" height="58" rx="29" />
    </>
  );
  const arm = (d: string, hand: [number, number]) => (
    <g>
      <path d={d} stroke={INK} strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d={d} stroke={body} strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx={hand[0]} cy={hand[1]} r="9" fill={body} stroke={INK} strokeWidth="4" />
    </g>
  );

  const arms: Record<Mood, ReactNode> = {
    happy: <>{arm('M46 128 Q30 138 26 150', [25, 152])}{arm('M178 128 Q194 138 198 150', [199, 152])}</>,
    wave: <>{arm('M46 128 Q30 138 26 150', [25, 152])}{arm('M180 112 Q200 96 206 72', [207, 68])}</>,
    cheer: <>{arm('M44 110 Q26 92 20 66', [19, 62])}{arm('M180 110 Q198 92 204 66', [205, 62])}</>,
    think: <>{arm('M46 128 Q30 138 26 150', [25, 152])}{arm('M176 136 Q160 152 140 142', [137, 140])}</>,
    sad: <>{arm('M48 132 Q40 146 40 158', [40, 160])}{arm('M176 132 Q184 146 184 158', [184, 160])}</>,
    wow: <>{arm('M44 116 Q22 112 14 96', [13, 92])}{arm('M180 116 Q202 112 210 96', [211, 92])}</>,
    sleep: null,
    cool: <>{arm('M46 128 Q30 138 26 150', [25, 152])}{arm('M180 112 Q200 96 206 72', [207, 68])}</>,
  };

  const eyes: Record<Mood, ReactNode> = {
    happy: <><Eye x={95} /><Eye x={130} /></>,
    wave: <><Eye x={95} /><Eye x={130} /></>,
    cheer: <>
      <path d="M87 108 Q95 98 103 108" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M122 108 Q130 98 138 108" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />
    </>,
    think: <><Eye x={97} dy={-3} dx={2} /><Eye x={132} dy={-3} dx={2} /></>,
    sad: <>
      <Eye x={95} dy={2} />
      <Eye x={130} dy={2} />
      <path d="M85 92 L102 97" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M140 92 L123 97" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>,
    wow: <>
      <circle cx="95" cy="104" r="10" fill="#fff" stroke={INK} strokeWidth="4" /><circle cx="95" cy="105" r="4.5" fill={INK} />
      <circle cx="130" cy="104" r="10" fill="#fff" stroke={INK} strokeWidth="4" /><circle cx="130" cy="105" r="4.5" fill={INK} />
    </>,
    sleep: <>
      <path d="M87 106 Q95 113 103 106" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M122 106 Q130 113 138 106" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />
    </>,
    cool: <>
      <path d="M80 96 H145 L141 110 Q133 118 122 110 L118 102 H107 L103 110 Q92 118 84 110 Z" fill={INK} />
      <path d="M88 100 L95 100" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M125 100 L132 100" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>,
  };

  const mouths: Record<Mood, ReactNode> = {
    happy: <path d="M102 122 Q112 132 122 122" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />,
    wave: <path d="M102 122 Q112 132 122 122" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />,
    cool: <path d="M100 124 Q114 132 124 121" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />,
    cheer: <>
      <path d="M98 119 Q112 144 126 119 Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M105 130 Q112 136 119 130 Q112 126 105 130 Z" fill="#FF7A9A" />
    </>,
    think: <path d="M104 126 L121 123" stroke={INK} strokeWidth="5" strokeLinecap="round" />,
    sad: <path d="M102 130 Q112 120 122 130" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />,
    wow: <ellipse cx="112" cy="127" rx="6" ry="8" fill={INK} />,
    sleep: <ellipse cx="112" cy="125" rx="4" ry="3" fill={INK} />,
  };

  const extras: Partial<Record<Mood, ReactNode>> = {
    think: <text x="182" y="52" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="40" fill={INK}>?</text>,
    sleep: <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fill={INK}>
      <text x="168" y="44" fontSize="24">z</text><text x="186" y="26" fontSize="18">z</text>
    </g>,
    sad: <path d="M141 112 Q146 122 141 127 Q136 122 141 112 Z" fill="#7CC8FF" stroke={INK} strokeWidth="2.5" />,
    cheer: <>
      <Spark x={10} y={22} s={0.9} />
      <Spark x={190} y={14} s={0.7} />
    </>,
  };

  return (
    <svg viewBox="0 0 224 176" width={size} height={size * (176 / 224)} className={className}
      role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {/* feet */}
      <ellipse cx="88" cy="160" rx="15" ry="9" fill={INK} />
      <ellipse cx="138" cy="160" rx="15" ry="9" fill={INK} />
      {arms[mood]}
      {/* sticker shadow, outline, fill */}
      <g transform="translate(5 6)" fill={INK} stroke={INK} strokeWidth="10" opacity="0.9">{parts}</g>
      <g fill={INK} stroke={INK} strokeWidth="10">{parts}</g>
      <g fill={body}>{parts}</g>
      {/* soft belly shading */}
      <path d="M52 142 Q112 158 172 140" stroke="#D9CCFF" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M78 52 Q92 36 112 34" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity={body === '#FFFFFF' ? 0 : 0.6} />
      {/* cheeks */}
      <ellipse cx="80" cy="120" rx="8" ry="5" fill="#FF9EB5" opacity="0.85" />
      <ellipse cx="146" cy="120" rx="8" ry="5" fill="#FF9EB5" opacity="0.85" />
      {eyes[mood]}
      {mouths[mood]}
      {extras[mood]}
    </svg>
  );
}

function Eye({ x, dx = 0, dy = 0 }: { x: number; dx?: number; dy?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={104} rx="6.5" ry="8.5" fill={INK} />
      <circle cx={x + 2 + dx} cy={101 + dy} r="2.4" fill="#fff" />
    </g>
  );
}

function Spark({ x, y, s = 1, fill = '#FFC233' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${s})`}
      d="M12 0 L15 9 L24 12 L15 15 L12 24 L9 15 L0 12 L9 9 Z"
      fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
  );
}

/* ------------------------------------------------------------------ */
/* Sticker props                                                       */
/* ------------------------------------------------------------------ */

function starPoints(cx: number, cy: number, outer: number, inner: number, n = 5) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / n) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

const SHAPES = {
  star: { kind: 'polygon' as const, v: starPoints(24, 25, 21, 9.5) },
  bolt: { kind: 'polygon' as const, v: '27,3 8,27 22,27 17,45 40,18 26,18 31,3' },
  heart: { kind: 'path' as const, v: 'M24 42 C7 31 3 19 10 11 C16 5 22 8 24 13 C26 8 32 5 38 11 C45 19 41 31 24 42 Z' },
  cloud: { kind: 'path' as const, v: 'M13 38 H36 A9 9 0 0 0 37 20 A12 12 0 0 0 14 17 A10.5 10.5 0 0 0 13 38 Z' },
  spark: { kind: 'path' as const, v: 'M24 3 L29 19 L45 24 L29 29 L24 45 L19 29 L3 24 L19 19 Z' },
  diamond: { kind: 'polygon' as const, v: '24,3 44,24 24,45 4,24' },
};
export type ShapeName = keyof typeof SHAPES;

interface StickerProps {
  shape: ShapeName;
  fill?: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
  shadow?: boolean;
  stroke?: string;
  strokeWidth?: number;
}

/** A single outlined sticker shape with an offset shadow. Decorative by default. */
export function Sticker({ shape, fill = '#FFC233', size = 40, className = '', style, shadow = true, stroke = INK, strokeWidth = 3 }: StickerProps) {
  const s = SHAPES[shape];
  const el = (props: Record<string, unknown>) =>
    s.kind === 'polygon' ? <polygon points={s.v} {...props} /> : <path d={s.v} {...props} />;
  return (
    <svg viewBox="-2 -2 54 54" width={size} height={size} className={className} style={style} aria-hidden>
      {shadow && <g transform="translate(3 3.5)">{el({ fill: stroke, stroke, strokeWidth, strokeLinejoin: 'round' })}</g>}
      {el({ fill, stroke, strokeWidth, strokeLinejoin: 'round' })}
    </svg>
  );
}

export function Coin({ size = 44, className = '', style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 52 52" width={size} height={size} className={className} style={style} aria-hidden>
      <ellipse cx="28" cy="29" rx="21" ry="21" fill={INK} />
      <circle cx="25" cy="25" r="21" fill="#FFC233" stroke={INK} strokeWidth="3" />
      <circle cx="25" cy="25" r="14" fill="#FFD969" stroke={INK} strokeWidth="2.5" />
      <polygon points={starPoints(25, 25.5, 8, 3.6)} fill="#E89B00" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 16 Q16 10 22 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Trophy({ size = 72, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 70" width={size} height={size * 70 / 64} className={className} aria-hidden>
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M14 14 Q2 14 4 26 Q6 36 18 36" fill="none" strokeWidth="5" />
        <path d="M50 14 Q62 14 60 26 Q58 36 46 36" fill="none" strokeWidth="5" />
        <path d="M14 6 H50 V22 A18 18 0 0 1 14 22 Z" fill="#FFC233" />
        <rect x="27" y="39" width="10" height="12" fill="#E89B00" />
        <rect x="16" y="51" width="32" height="12" rx="3" fill="#8A4DFF" />
      </g>
      <polygon points={starPoints(32, 22, 7, 3.2)} fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 12 V22" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Planet({ size = 64, className = '', style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 70 52" width={size} height={size * 52 / 70} className={className} style={style} aria-hidden>
      <circle cx="37" cy="28" r="17" fill={INK} />
      <circle cx="35" cy="26" r="17" fill="#3DD6C4" stroke={INK} strokeWidth="3" />
      <path d="M24 20 Q30 14 38 15" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse cx="35" cy="28" rx="32" ry="8" fill="none" stroke={INK} strokeWidth="7" transform="rotate(-14 35 28)" />
      <ellipse cx="35" cy="28" rx="32" ry="8" fill="none" stroke="#FF8A5B" strokeWidth="3" transform="rotate(-14 35 28)" />
      <path d="M19 26 A17 17 0 0 0 51 30" fill="#3DD6C4" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

/** A loose hand-drawn squiggle, used to underline or connect things. */
export function Squiggle({ className = '', color = INK }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 200 20" className={className} preserveAspectRatio="none" aria-hidden>
      <path d="M2 12 Q 18 2 34 11 T 66 11 T 98 11 T 130 11 T 162 11 T 198 10" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Answer tiles                                                        */
/* ------------------------------------------------------------------ */

/** Each answer slot has its own colour and glyph, so players can match the big screen at a glance. */
export const ANSWER_STYLES = [
  { bg: 'bg-tomato', text: 'text-white', glyph: 'bolt' as ShapeName, name: 'red bolt' },
  { bg: 'bg-ocean', text: 'text-white', glyph: 'star' as ShapeName, name: 'blue star' },
  { bg: 'bg-sun', text: 'text-ink', glyph: 'heart' as ShapeName, name: 'yellow heart' },
  { bg: 'bg-violet', text: 'text-white', glyph: 'cloud' as ShapeName, name: 'purple cloud' },
  { bg: 'bg-mint', text: 'text-ink', glyph: 'diamond' as ShapeName, name: 'green diamond' },
  { bg: 'bg-[#FF8A5B]', text: 'text-ink', glyph: 'spark' as ShapeName, name: 'orange spark' },
];
export const answerStyle = (i: number) => ANSWER_STYLES[i % ANSWER_STYLES.length];

export function AnswerGlyph({ index, size = 30 }: { index: number; size?: number }) {
  return <Sticker shape={answerStyle(index).glyph} fill="#fff" size={size} shadow={false} strokeWidth={3.5} />;
}

/* ------------------------------------------------------------------ */
/* Avatars                                                             */
/* ------------------------------------------------------------------ */

const AVATAR_COLORS = ['#FFC233', '#3DD6C4', '#FF8A5B', '#8A4DFF', '#1E6FE0', '#FF7A9A', '#1FBF84', '#E5484D'];
function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}
export const avatarColor = (name: string) => AVATAR_COLORS[hash(name) % AVATAR_COLORS.length];

export function Avatar({ name, size = 40, className = '' }: { name: string; size?: number; className?: string }) {
  const bg = avatarColor(name);
  const dark = ['#8A4DFF', '#1E6FE0', '#E5484D'].includes(bg);
  const initials = name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return (
    <span className={`grid shrink-0 place-items-center rounded-full border-2 border-ink font-display font-extrabold ${className}`}
      style={{ width: size, height: size, background: bg, color: dark ? '#fff' : INK, fontSize: size * 0.38 }} aria-hidden>
      {initials}
    </span>
  );
}
