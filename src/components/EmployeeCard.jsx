import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, CircleDashed, PenLine } from 'lucide-react';
import Avatar from './Avatar.jsx';
import ScoreBadge from './ScoreBadge.jsx';
import Sparkline from './Sparkline.jsx';
import { overall } from '../../shared/analytics.js';
import { DIMENSIONS, scoreStyle } from '../lib/constants.js';

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

export default function EmployeeCard({ employee, reviews, current, onOpen }) {
  // reviews: this employee's reviews, newest first
  const history = [...reviews].reverse().slice(-6).map(overall);
  const latest = reviews[0];
  const previous = reviews[1];
  const delta = latest && previous ? overall(latest) - overall(previous) : 0;
  const reviewed = Boolean(current);

  const Trend = delta > 0.2 ? ArrowUpRight : delta < -0.2 ? ArrowDownRight : ArrowRight;
  const trendTone = delta > 0.2 ? 'text-emerald-600 dark:text-emerald-400' : delta < -0.2 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400';

  return (
    <motion.button
      variants={item}
      type="button"
      onClick={onOpen}
      className="surface group flex w-full flex-col p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-500/50"
    >
      <div className="flex items-start gap-3">
        <Avatar user={employee} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900 dark:text-white">{employee.name}</p>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">{employee.title}</p>
        </div>
        {reviewed ? <ScoreBadge value={overall(current)} /> : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <CircleDashed className="h-3.5 w-3.5" /> Pending
          </span>
        )}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="space-y-1.5">
          {reviewed ? (
            DIMENSIONS.map((d) => (
              <div key={d.key} className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="w-[4.5rem]">{d.label.split(' ')[0]}</span>
                <span className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className="h-1.5 w-4 rounded-full" style={{ background: n <= current[d.key] ? scoreStyle(current[d.key]).hex : 'rgba(148,163,184,.3)' }} />
                  ))}
                </span>
              </div>
            ))
          ) : (
            <p className="max-w-[11rem] text-sm text-slate-500 dark:text-slate-400">
              {latest ? `Last review: ${overall(latest).toFixed(1)} overall` : 'No reviews yet'}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <Sparkline values={history} />
          {previous && (
            <span className={`flex items-center gap-0.5 text-xs font-semibold ${trendTone}`}>
              <Trend className="h-3.5 w-3.5" />
              {delta > 0 ? '+' : ''}{delta.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-sm font-semibold text-brand-600 dark:border-white/5 dark:text-brand-300">
        <PenLine className="h-4 w-4" />
        {reviewed ? 'Edit review' : 'Write review'}
      </div>
    </motion.button>
  );
}
