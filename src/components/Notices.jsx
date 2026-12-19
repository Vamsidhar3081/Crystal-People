import { AlertTriangle, DatabaseZap, RefreshCw } from 'lucide-react';
import { Gem } from './Logo.jsx';

export function ConfigMissing() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="surface max-w-lg p-8">
        <div className="mb-4 flex items-center gap-3"><Gem size={36} /><h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Connect Supabase to continue</h1></div>
        <p className="text-slate-600 dark:text-slate-300">This app stores reviews in Supabase, but the connection keys are missing.</p>
        <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Copy <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-white/10">.env.example</code> to <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-white/10">.env</code></li>
          <li>Set <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-white/10">VITE_SUPABASE_URL</code> and <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-white/10">VITE_SUPABASE_ANON_KEY</code></li>
          <li>Restart <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-white/10">npm run dev</code> (or redeploy on Vercel)</li>
        </ol>
        <p className="mt-4 text-sm text-slate-500">The README has the full setup, including the SQL to run.</p>
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="surface mx-auto max-w-xl p-8 text-center">
      <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"><AlertTriangle className="h-6 w-6" /></span>
      <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">We couldn't load the reviews</h2>
      <p className="mt-2 text-slate-600 dark:text-slate-300">{message}</p>
      <button onClick={onRetry} className="btn-primary mt-5"><RefreshCw className="h-4 w-4" /> Try again</button>
    </div>
  );
}

export function EmptyState({ title, body }) {
  return (
    <div className="surface mx-auto max-w-xl p-10 text-center">
      <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><DatabaseZap className="h-6 w-6" /></span>
      <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
      <p className="mt-2 text-slate-600 dark:text-slate-300">{body}</p>
    </div>
  );
}
