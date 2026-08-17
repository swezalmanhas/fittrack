import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navLinkClass = ({ isActive }) =>
  `whitespace-nowrap text-sm font-medium transition-colors ${
    isActive ? 'text-accent' : 'text-slate-400 hover:text-white'
  }`;

const AUTHENTICATED_LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/progress', label: 'Progress' },
  { to: '/exercises', label: 'Exercises' },
  { to: '/meals', label: 'Meals' },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
];

export default function NavBar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-background/80 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-display text-2xl tracking-wide text-accent">
            FIT<span className="text-white">TRACK</span>
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-slate-500 sm:inline">Hey, {user?.name}</span>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="btn-ghost"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <Link to="/login" className="text-sm font-medium text-slate-400 hover:text-white">
                Log in
              </Link>
              <Link to="/register" className="btn-primary !py-2 text-sm">
                Sign up
              </Link>
            </div>
          )}
        </div>

        {isAuthenticated && (
          <nav className="mt-3 flex items-center gap-5 overflow-x-auto pb-1">
            {AUTHENTICATED_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
