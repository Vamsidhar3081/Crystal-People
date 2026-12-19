import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import Avatar from './Avatar.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  // The user becomes null during sign-out while this page is still on screen, so render nothing instead of crashing.
  if (!user) return null;
  const out = () => { setConfirming(false); logout(); navigate('/login', { replace: true }); };

  return (
    <>
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-night/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="hidden rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 sm:inline">
            {user.role === 'manager' ? 'Manager view' : 'Employee view'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <ThemeToggle />
          <div className="flex items-center gap-2.5">
            <Avatar user={user} size={34} />
            <div className="hidden leading-tight md:block">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{user.title}</p>
            </div>
          </div>
          <button onClick={() => setConfirming(true)} aria-label="Sign out" className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
    <ConfirmDialog
      open={confirming}
      title="Sign out?"
      body="You will need to log in again to see your dashboard."
      confirmLabel="Sign out"
      onConfirm={out}
      onCancel={() => setConfirming(false)}
    />
    </>
  );
}