import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Moon, Sun, LogOut, UserRound, History, LayoutGrid } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navLink = ({ isActive }: { isActive: boolean }) =>
  `rounded-xl px-3 py-2 text-[15px] font-bold transition hover:bg-line/5 ${isActive ? 'bg-sun/40' : ''}`;

export function Navbar() {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-4">
        <Link to={user ? '/dashboard' : '/'} aria-label="BUK Quiz home" className="rounded-xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-violet">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1.5" aria-label="Main">
          <NavLink to="/join" className={p => `${navLink(p)} hidden min-[420px]:inline-flex`}>Join a game</NavLink>
          {user && <NavLink to="/dashboard" className={({ isActive }) => `${navLink({ isActive })} hidden sm:inline-flex items-center gap-1.5`}><LayoutGrid className="h-4 w-4" aria-hidden />My quizzes</NavLink>}
          <button onClick={toggle} className="btn-ghost btn-icon ml-1" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          {user ? (
            <>
              <Link to="/dashboard" className="btn-ghost btn-icon sm:hidden" aria-label="My quizzes"><LayoutGrid className="h-[18px] w-[18px]" /></Link>
              <Link to="/history" className="btn-ghost btn-icon" aria-label="Game history"><History className="h-[18px] w-[18px]" /></Link>
              <Link to="/profile" className="btn-ghost btn-icon" aria-label="Profile"><UserRound className="h-[18px] w-[18px]" /></Link>
              <button onClick={() => { signOut(); navigate('/'); }} className="btn-ghost btn-icon hidden sm:inline-flex" aria-label="Sign out">
                <LogOut className="h-[18px] w-[18px]" />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-grape btn-sm ml-1">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
