/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Theme-aware tokens (switch with .dark)
        bg: v('bg'),
        surface: v('surface'),
        text: v('text'),
        line: v('line'),
        muted: v('muted'),
        // Fixed brand colours
        ink: '#1C1530',
        grape: { DEFAULT: '#4B1FB8', deep: '#2A0E73', light: '#7B4DFF' },
        lilac: '#E9E1FF',
        sun: '#FFC233',
        tomato: '#E5484D',
        ocean: '#1E6FE0',
        violet: '#8A4DFF',
        mint: '#1FBF84',
        coral: '#F0445A',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'pop-sm': '2px 3px 0 0 rgb(var(--line))',
        pop: '4px 5px 0 0 rgb(var(--line))',
        'pop-lg': '7px 8px 0 0 rgb(var(--line))',
        'pop-ink': '4px 5px 0 0 #1C1530',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0) rotate(var(--r,0deg))' }, '50%': { transform: 'translateY(-10px) rotate(var(--r,0deg))' } },
        wiggle: { '0%,100%': { transform: 'rotate(-4deg)' }, '50%': { transform: 'rotate(4deg)' } },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        wiggle: 'wiggle 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
