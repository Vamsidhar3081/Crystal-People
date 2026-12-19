import { AnimatePresence, motion } from 'framer-motion';
import { SCORE_LABELS, scoreStyle } from '../lib/constants.js';

export default function RatingInput({ dimension, value, onChange, error }) {
  const { icon: Icon, label, hint, color } = dimension;
  return (
    <div className="rounded-xl border border-slate-200/80 p-4 dark:border-white/10">
      <div className="mb-3 flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: `${color}1f`, color }}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-slate-900 dark:text-white">{label}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{hint}</p>
        </div>
      </div>

      <div role="radiogroup" aria-label={`${label} score`} className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const selected = value === n;
          return (
            <motion.button
              key={n}
              type="button"
              role="radio"
              aria-checked={selected}
              whileTap={{ scale: 0.92 }}
              animate={{ scale: selected ? 1.06 : 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 26 }}
              onClick={() => onChange(n)}
              className={`h-11 rounded-lg text-base font-bold transition-colors ${
                selected
                  ? `${scoreStyle(n).solid} shadow-md`
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10'
              }`}
            >
              {n}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-2 h-5 text-sm">
        <AnimatePresence mode="wait" initial={false}>
          {value ? (
            <motion.p key={value} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="font-medium text-slate-600 dark:text-slate-300">
              {SCORE_LABELS[value]}
            </motion.p>
          ) : (
            <p className="text-slate-400">Select 1 to 5</p>
          )}
        </AnimatePresence>
      </div>
      {error && <p className="mt-1 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
