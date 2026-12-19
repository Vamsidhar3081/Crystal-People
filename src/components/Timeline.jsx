import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Minus, Quote, Sparkles } from 'lucide-react';
import ScoreBadge from './ScoreBadge.jsx';
import { DIMENSIONS, scoreStyle } from '../lib/constants.js';
import { overall } from '../../shared/analytics.js';
import { formatDate, formatMonth } from '../lib/dates.js';

export default function Timeline({ reviews, managerName }) {
  // reviews newest first
  return (
    <ol className="relative space-y-6 border-l-2 border-slate-200 pl-6 dark:border-white/10 sm:pl-8">
      {reviews.map((r, i) => {
        const prev = reviews[i + 1];
        const delta = prev ? overall(r) - overall(prev) : null;
        const o = overall(r);
        const Delta = delta === null ? null : delta > 0.05 ? ArrowUpRight : delta < -0.05 ? ArrowDownRight : Minus;
        const deltaTone = delta > 0.05 ? 'text-emerald-600 dark:text-emerald-400' : delta < -0.05 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400';
        return (
          <motion.li
            key={r.id}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <motion.span
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.1 }}
              className="absolute -left-[2.15rem] top-5 h-4 w-4 rounded-full border-[3px] border-white dark:border-night sm:-left-[2.65rem]"
              style={{ background: scoreStyle(o).hex }}
            />
            <article className={`surface p-5 ${i === 0 ? 'border-brand-300 dark:border-brand-500/50' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{formatMonth(r.review_month)}</h3>
                    {i === 0 && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">Latest</span>}
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Reviewed by {managerName} on {formatDate(r.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {Delta && (
                    <span className={`flex items-center gap-0.5 text-sm font-semibold ${deltaTone}`}>
                      <Delta className="h-4 w-4" />{delta > 0 ? '+' : ''}{delta.toFixed(1)}
                    </span>
                  )}
                  <ScoreBadge value={o} size="lg" />
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {DIMENSIONS.map((d) => (
                  <div key={d.key}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">{d.label}</span>
                      <span className="font-semibold tabular-nums text-slate-800 dark:text-slate-100">{r[d.key]}/5</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(r[d.key] / 5) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
                        className={`h-full rounded-full ${scoreStyle(r[d.key]).bar}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-3 rounded-lg bg-slate-50 p-4 dark:bg-white/5">
                <Quote className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">{r.comment}</p>
              </div>
              {r.ai_assisted && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                  <Sparkles className="h-3.5 w-3.5" /> Wording refined with the AI review coach and approved by your manager
                </p>
              )}
            </article>
          </motion.li>
        );
      })}
    </ol>
  );
}
