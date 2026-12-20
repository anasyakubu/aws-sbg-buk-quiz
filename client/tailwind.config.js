/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        surface: v('surface'),
        raised: v('raised'),
        text: v('text'),
        muted: v('muted'),
        line: v('line'),
        // Game palette taken from the quiz reference screen
        royal: { DEFAULT: '#40109E', deep: '#2B0A73', night: '#1B0650' },
        violet: { DEFAULT: '#8B45FF', soft: '#A57BFF', pale: '#F1EAFF' },
        go: { DEFAULT: '#3FBF55', edge: '#2E9A41', pale: '#E3F8DE', line: '#8ED98A' },
        bad: { DEFAULT: '#EF4444', pale: '#FFE1E1', line: '#F29494' },
        blue: { DEFAULT: '#3D5AFE', pale: '#E8ECFF' },
        sun: '#FFD43B',
        ink: '#15131D',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
        display: ['Anton', 'Impact', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(25, 10, 70, 0.04), 0 12px 32px -12px rgba(25, 10, 70, 0.18)',
        lift: '0 2px 4px rgba(25, 10, 70, 0.05), 0 28px 50px -18px rgba(25, 10, 70, 0.35)',
        go: '0 6px 0 0 #2E9A41',
        'go-sm': '0 4px 0 0 #2E9A41',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-6px)' }, '75%': { transform: 'translateX(6px)' } },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
        shake: 'shake 0.35s ease-in-out 2',
      },
    },
  },
  plugins: [],
};
