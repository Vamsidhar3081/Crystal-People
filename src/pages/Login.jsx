import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, UserRound, UsersRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { DEMO_PASSWORD, EMPLOYEES, MANAGER } from '../lib/users.js';
import Logo, { Gem } from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

const POINTS = [
  { icon: UsersRound, text: 'Managers score three areas each month in under two minutes.' },
  { icon: Sparkles, text: 'An AI coach sharpens vague notes into feedback people can act on.' },
  { icon: UserRound, text: 'Employees see their growth as a clear timeline, not a spreadsheet.' },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  if (user) return <Navigate to={user.role === 'manager' ? '/manager' : '/employee'} replace />;

  const fill = (e) => { setEmail(e); setPassword(DEMO_PASSWORD); setError(''); };

  const submit = (ev) => {
    ev.preventDefault();
    setBusy(true);
    setTimeout(() => {
      const u = login(email, password);
      if (!u) {
        setError('That email and password do not match. Use one of the demo accounts below.');
        setShake((s) => s + 1);
        setBusy(false);
        return;
      }
      navigate(u.role === 'manager' ? '/manager' : '/employee', { replace: true });
    }, 350);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <motion.div aria-hidden="true" className="absolute -right-24 top-10 opacity-20" animate={{ rotate: [0, 8, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}><Gem size={460} /></motion.div>
        <motion.div aria-hidden="true" className="absolute -bottom-20 -left-16 opacity-10" animate={{ rotate: [0, -10, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}><Gem size={340} /></motion.div>
        <Logo light size={34} />
        <div className="relative max-w-lg">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="text-5xl font-bold leading-[1.08]">
            Monthly check-ins that help people grow.
          </motion.h1>
          <ul className="mt-10 space-y-5">
            {POINTS.map(({ icon: Icon, text }, i) => (
              <motion.li key={text} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.12, duration: 0.5 }} className="flex items-start gap-3.5 text-lg text-brand-100">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10"><Icon className="h-[18px] w-[18px]" /></span>
                {text}
              </motion.li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-200">Crystal Group &middot; Internal prototype</p>
      </div>

      <div className="relative flex items-center justify-center p-6 sm:p-10">
        <ThemeToggle className="absolute right-5 top-5" />
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Sign in</h2>
          <p className="mt-1.5 text-slate-500 dark:text-slate-400">Use your Crystal account to continue.</p>

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="field-label">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} placeholder="you@crystal.demo" className="input !pl-10" required />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="field-label">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} className="input !pl-10 !pr-11" required />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div key={shake} className={error ? 'animate-shake' : ''} aria-live="polite">
              {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
            </div>

            <button type="submit" disabled={busy || !email || !password} className="btn-primary w-full !py-3">
              {busy ? 'Signing in...' : 'Sign in'} {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-8 rounded-xl border border-dashed border-slate-300 p-4 dark:border-white/15">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Demo accounts</p>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Every account uses the password <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700 dark:bg-white/10 dark:text-slate-200">{DEMO_PASSWORD}</code></p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => fill(MANAGER.email)} className="btn-secondary !py-2"><UsersRound className="h-4 w-4" /> Manager</button>
              <select aria-label="Pick an employee account" defaultValue="" onChange={(e) => e.target.value && fill(e.target.value)} className="input !w-auto !py-2">
                <option value="" disabled>Employee...</option>
                {EMPLOYEES.map((e) => <option key={e.id} value={e.email}>{e.name}</option>)}
              </select>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
