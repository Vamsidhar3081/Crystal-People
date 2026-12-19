import { motion } from 'framer-motion';
import { Sparkles, Undo2, Wand2 } from 'lucide-react';
import { FALLBACK_REASONS } from '../lib/ai.js';

const FLAG_LABEL = { vague: 'Vague', harsh: 'Harsh tone', biased: 'Possible bias' };
const FLAG_TONE = {
  vague: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  harsh: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  biased: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300',
};

export default function CoachPanel({ data, applied, canUndo, onApply, onUndo }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="mt-3 rounded-xl border border-brand-200 bg-brand-50/60 p-3 dark:border-brand-500/30 dark:bg-brand-500/10"
      aria-label="Review coach actions"
      role="status"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand-800 dark:text-brand-200">
          <Sparkles className="h-4 w-4" /> Review coach
        </p>
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-white/10 dark:text-slate-300">
          {data.source === 'ai' ? 'AI-generated' : 'Built-in checks'}
        </span>
      </div>

      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
        The suggestion is shown in the comment box above.
        {data.source === 'fallback' && ` ${FALLBACK_REASONS[data.reason] || FALLBACK_REASONS.default}`}
      </p>

      {data.flags.length > 0 && (
        <ul className="mt-2 space-y-1">
          {data.flags.map((f, i) => (
            <li key={`${f.text}-${i}`} className="text-xs text-slate-600 dark:text-slate-300">
              <span className={`mr-1.5 rounded px-1.5 py-0.5 font-semibold ${FLAG_TONE[f.type]}`}>{FLAG_LABEL[f.type]}</span>
              &ldquo;{f.text}&rdquo;{f.suggestion ? ` — ${f.suggestion}` : ''}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onApply} disabled={applied} className="btn-primary !py-2">
          <Wand2 className="h-4 w-4" /> {applied ? 'Applied to your comment' : 'Use this version'}
        </button>
        {canUndo && (
          <button type="button" onClick={onUndo} className="btn-secondary !py-2">
            <Undo2 className="h-4 w-4" /> Restore my notes
          </button>
        )}
      </div>
    </motion.section>
  );
}
