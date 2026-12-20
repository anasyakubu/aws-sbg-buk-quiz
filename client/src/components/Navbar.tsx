import { Link, NavLink } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { Logo } from './Logo';
import { Avatar } from './three';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const tab = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-[14px] font-semibold transition ${isActive ? 'bg-surface text-text shadow-soft' : 'text-muted hover:text-text'}`;

export function Navbar() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-40 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-4">
        <Link to={user ? '/dashboard' : '/'} aria-label="BUK Quiz home" className="rounded-xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-violet">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 rounded-full bg-line/60 p-1 md:flex">
          <NavLink to="/join" className={tab}>Join a game</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className={tab}>My quizzes</NavLink>
              <NavLink to="/history" className={tab}>History</NavLink>
            </>
          ) : <NavLink to="/" end className={tab}>Home</NavLink>}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={toggle} className="btn-icon bg-surface text-text shadow-soft hover:text-violet" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          {user ? (
            <Link to="/profile" aria-label="Your profile" className="rounded-full focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-violet">
              {user.avatarUrl
                ? <img src={user.avatarUrl} alt="" className="h-11 w-11 rounded-full object-cover" />
                : <Avatar name={user.name} size={44} />}
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden px-2 text-[14px] font-semibold sm:inline">Log in</Link>
              <Link to="/register" className="btn-dark btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
      {/* Phone tab bar for signed-in pages */}
      <nav aria-label="Sections" className="mx-4 mb-2 flex items-center gap-1 rounded-full bg-line/60 p-1 md:hidden">
        <NavLink to="/join" className={p => `${tab(p)} flex-1 text-center`}>Join</NavLink>
        {user
          ? <><NavLink to="/dashboard" className={p => `${tab(p)} flex-1 text-center`}>Quizzes</NavLink><NavLink to="/history" className={p => `${tab(p)} flex-1 text-center`}>History</NavLink></>
          : <NavLink to="/" end className={p => `${tab(p)} flex-1 text-center`}>Home</NavLink>}
      </nav>
    </header>
  );
}
