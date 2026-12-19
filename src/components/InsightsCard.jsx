import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Flag, Loader2, RefreshCw, Sparkles, Target, TrendingUp, Trophy } from 'lucide-react';
import Skeleton from './Skeleton.jsx';
import { getInsights, FALLBACK_REASONS } from '../lib/ai.js';

const TREND = {
  improving: { icon: ArrowUpRight, label: 'Improving', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
  declining: { icon: ArrowDownRight, label: 'Declining', tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  stable: { icon: ArrowRight, label: 'Steady', tone: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200' },
  insufficient: { icon: ArrowRight, label: 'Too early to tell', tone: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200' },
};

const stagger = { show: { transition: { staggerChildren: 0.08 } } };
const rise = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function InsightsCard({ employee, reviews }) {
  const latest = reviews[0];
  const cacheKey = `cp_insights:${employee.id}:${reviews.length}:${latest?.created_at}`;
  const [state, setState] = useState({ status: 'loading' });
  const startedFor = useRef(null);

  const generate = useCallback(
    async (force = false) => {
      if (!force) {
        try {
          const cached = sessionStorage.getItem(cacheKey);
          if (cached) {
            const data = JSON.parse(cached);
            if (data.source === 'ai') {
              console.info('[insights] using cached AI result');
              setState({ status: 'done', data });
              return;
            }
            console.info('[insights] discarded cached fallback; retrying AI request');
            sessionStorage.removeItem(cacheKey);
          }
        } catch { /* ignore */ }
      }
      console.info('[insights] generation started', { force });
      setState({ status: 'loading' });
      try {
        const data = await getInsights({
          employeeId: employee.id,
          employeeName: employee.name,
          role: employee.title,
          reviews: [...reviews].reverse().map(({ review_month, output_quality, attendance, teamwork, comment }) => ({ review_month, output_quality, attendance, teamwork, comment })),
        });
        console.info('[insights] generation completed', { source: data.source, reason: data.reason || null });
        try {
          if (data.source === 'ai') sessionStorage.setItem(cacheKey, JSON.stringify(data));
          else sessionStorage.removeItem(cacheKey);
        } catch { /* ignore */ }
        setState({ status: 'done', data });
      } catch (err) {
        console.error('[insights] generation failed', { errorName: err.name });
        setState({ status: 'error', message: err.message });
      }
    },
    [cacheKey, employee, reviews],
  );

  useEffect(() => {
    if (startedFor.current === cacheKey) return;
    startedFor.current = cacheKey;
    generate(false);
  }, [cacheKey, generate]);

  const d = state.data;
  const trend = d ? TREND[d.trend.label] || TREND.stable : null;

  return (
    <section className="surface overflow-hidden" aria-label="Growth insights">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-teal-500 text-white">
            <Sparkles className="h-[18px] w-[18px]" />
          </span>
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">Growth insights <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">AI</span></h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Written from your own review history</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {d && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-white/10 dark:text-slate-300">
              {d.source === 'ai' ? 'AI-generated' : 'Built-in analysis'}
            </span>
          )}
          <button type="button" onClick={() => generate(true)} disabled={state.status === 'loading'} className="btn-secondary !px-3 !py-2">
            {state.status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </button>
        </div>
      </div>

      <div className="p-5">
        <AnimatePresence mode="wait" initial={false}>
          {state.status === 'loading' && (
            <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <Skeleton className="h-7 w-3/4" />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2"><Skeleton className="h-5 w-1/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-4 w-2/3" /></div>
                <div className="space-y-2"><Skeleton className="h-5 w-1/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-4 w-2/3" /></div>
              </div>
            </motion.div>
          )}

          {state.status === 'error' && (
            <motion.p key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              {state.message}
            </motion.p>
          )}

          {state.status === 'done' && (
            <motion.div key="d" variants={stagger} initial="hidden" animate="show" className="space-y-5">
              <motion.p variants={rise} className="font-display text-xl font-bold text-slate-900 dark:text-white">{d.headline}</motion.p>
              {d.source === 'fallback' && (
                <motion.p variants={rise} className="text-sm text-slate-500 dark:text-slate-400">{FALLBACK_REASONS[d.reason] || FALLBACK_REASONS.default}</motion.p>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <motion.div variants={rise} className="space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-white/10">
                  <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><TrendingUp className="h-4 w-4 text-brand-600 dark:text-brand-300" /> Performance analysis</p>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold ${trend.tone}`}>
                    <trend.icon className="h-4 w-4" /> {trend.label}
                  </span>
                  <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">{d.trend.summary}</p>
                  <div className="flex gap-2.5 rounded-lg bg-emerald-50 p-3 dark:bg-emerald-500/10">
                    <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-slate-700 dark:text-slate-200"><span className="font-semibold">Strongest: {d.strongest.label}.</span> {d.strongest.evidence}</p>
                  </div>
                </motion.div>

                <motion.div variants={rise} className="space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-white/10">
                  <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><Target className="h-4 w-4 text-brand-600 dark:text-brand-300" /> Growth recommendations</p>
                  <div className="flex gap-2.5 rounded-lg bg-amber-50 p-3 dark:bg-amber-500/10">
                    <Flag className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <p className="text-sm text-slate-700 dark:text-slate-200"><span className="font-semibold">Focus next: {d.focus.label}.</span> {d.focus.why}</p>
                  </div>
                  <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300"><span className="font-semibold text-slate-900 dark:text-white">Goal for next month: </span>{d.goal}</p>
                  <ul className="space-y-1.5">
                    {d.actions.map((a, i) => (
                      <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}