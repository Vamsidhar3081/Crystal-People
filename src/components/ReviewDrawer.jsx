import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Loader2, Send, Sparkles, X } from 'lucide-react';
import Avatar from './Avatar.jsx';
import RatingInput from './RatingInput.jsx';
import CoachPanel from './CoachPanel.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';
import ScoreBadge from './ScoreBadge.jsx';
import { DIMENSIONS, scoreStyle } from '../lib/constants.js';
import { overall } from '../../shared/analytics.js';
import { cleanNotes } from '../../shared/notes.js';
import { formatMonth, formatMonthShort } from '../lib/dates.js';
import { coachReview } from '../lib/ai.js';
import { saveReview } from '../lib/reviews.js';
import { useToast } from '../context/ToastContext.jsx';

const MIN_COMMENT = 20;

export default function ReviewDrawer({ employee, month, existing, history, manager, onClose, onSaved }) {
  const toast = useToast();
  const [scores, setScores] = useState({
    output_quality: existing?.output_quality ?? 0,
    attendance: existing?.attendance ?? 0,
    teamwork: existing?.teamwork ?? 0,
  });
  const [comment, setComment] = useState(existing?.comment ?? '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [ai, setAi] = useState({ status: 'idle' });
  const [applied, setApplied] = useState(Boolean(existing?.ai_assisted));
  const [backup, setBackup] = useState(null);          // the manager's notes, kept while AI text is in the box
  const [appliedText, setAppliedText] = useState(null); // the AI version currently written into the comment box
  const coachBusy = useRef(false);                      // blocks double-clicks before React re-renders

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const allScored = DIMENSIONS.every((d) => scores[d.key] > 0);
  const preview = allScored ? (scores.output_quality + scores.attendance + scores.teamwork) / 3 : 0;
  const recent = useMemo(() => history.filter((r) => r.review_month !== month).slice(0, 3), [history, month]);

  const setScore = (key, v) => {
    setScores((s) => ({ ...s, [key]: v }));
    setErrors((e) => ({ ...e, scores: undefined, [key]: undefined }));
  };

  // True while the comment box still holds an AI version we wrote into it.
  const commentIsAiVersion = appliedText !== null && comment === appliedText;
  // Nothing new to improve: the box already equals the latest suggestion.
  const alreadyImproved = ai.status === 'done' && comment === ai.data.improved_comment;

  async function runCoach() {
    if (coachBusy.current || alreadyImproved) return;
    // Always coach the manager's own notes, never the AI text we wrote into the box earlier.
    const notes = cleanNotes(commentIsAiVersion ? backup : comment);
    const e = {};
    if (!allScored) e.scores = 'Score all three areas first so the coach can check your comment against them.';
    if (notes.length < 10) e.comment = 'Write a few rough notes (at least 10 characters) for the coach to work with.';
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    coachBusy.current = true;
    setAi({ status: 'loading' });
    try {
      const data = await coachReview({
        employeeName: employee.name,
        role: employee.title,
        month: formatMonth(month),
        scores,
        notes,
      });
      setBackup((previous) => previous !== null ? previous : commentIsAiVersion ? backup : comment);
      setComment(data.improved_comment);
      setAppliedText(data.improved_comment);
      setApplied(false);
      setAi({ status: 'done', data });
    } catch (err) {
      setAi({ status: 'error', message: err.message });
    } finally {
      coachBusy.current = false;
    }
  }

  const applySuggestion = () => {
    const improved = ai.data.improved_comment;
    if (comment !== improved) {
      setBackup((previous) => previous !== null ? previous : commentIsAiVersion ? backup : comment);
      setComment(improved);
      setAppliedText(improved);
    }
    setApplied(true);
    setErrors((e) => ({ ...e, comment: undefined }));
  };
  const undo = () => { setComment(backup); setBackup(null); setAppliedText(null); setApplied(false); };

  async function submit() {
    const e = {};
    if (!allScored) e.scores = 'Please score all three areas.';
    if (comment.trim().length < MIN_COMMENT) e.comment = `Write at least ${MIN_COMMENT} characters so the feedback is useful to ${employee.name.split(' ')[0]}.`;
    else if (/\[[^\]]+\]/.test(comment)) e.comment = 'Replace the [bracketed] placeholders with real examples before submitting.';
    if (Object.keys(e).length) { setErrors(e); return; }

    setSaving(true);
    try {
      const saved = await saveReview({
        employee_id: employee.id,
        manager_id: manager.id,
        review_month: month,
        output_quality: scores.output_quality,
        attendance: scores.attendance,
        teamwork: scores.teamwork,
        comment: comment.trim(),
        ai_assisted: applied || appliedText !== null,
      });
      toast.success(`${existing ? 'Updated' : 'Submitted'} ${employee.name.split(' ')[0]}'s review for ${formatMonth(month)}.`);
      onSaved(saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Review for ${employee.name}`}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 36 }}
        className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl dark:bg-night-800"
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 dark:border-white/10">
          <Avatar user={employee} size={44} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg font-bold text-slate-900 dark:text-white">{employee.name}</h2>
            <p className="truncate text-sm text-slate-500 dark:text-slate-400">{employee.title} &middot; {formatMonth(month)}</p>
          </div>
          <button onClick={onClose} aria-label="Close review" className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 dark:hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {recent.length > 0 && (
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Recent months</p>
              <div className="flex flex-1 flex-wrap justify-end gap-3">
                {recent.map((r) => (
                  <div key={r.id} className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                    {formatMonthShort(r.review_month)} <ScoreBadge value={overall(r)} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {DIMENSIONS.map((d) => (
              <RatingInput key={d.key} dimension={d} value={scores[d.key]} onChange={(v) => setScore(d.key, v)} />
            ))}
            {errors.scores && <p className="text-sm text-rose-600 dark:text-rose-400">{errors.scores}</p>}
          </div>

          <AnimatePresence>
            {allScored && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-white/10">
                  <p className="font-medium text-slate-700 dark:text-slate-200">Overall score</p>
                  <p className="font-display text-2xl font-bold tabular-nums" style={{ color: scoreStyle(preview).hex }}>
                    <AnimatedNumber value={preview} duration={0.5} />
                    <span className="ml-1 text-sm font-medium text-slate-400">/ 5</span>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            {ai.status === 'done' && ai.data.consistency.status === 'mismatch' && (
              <p aria-live="polite" className="mb-3 flex items-start gap-2 rounded-lg bg-amber-50/80 px-3 py-2 text-xs leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong className="font-semibold">Rating check:</strong> This comment may not align with the ratings. {ai.data.consistency.issues[0] || ai.data.consistency.summary} This is just a hint; it will not block submission.
                </span>
              </p>
            )}
            <div className="flex items-end justify-between">
              <label htmlFor="comment" className="field-label !mb-1.5">Comment for {employee.name.split(' ')[0]}</label>
              <span className={`mb-1.5 text-xs tabular-nums ${comment.trim().length >= MIN_COMMENT ? 'text-slate-400' : 'text-amber-600 dark:text-amber-400'}`}>{comment.trim().length} chars</span>
            </div>
            <textarea
              id="comment"
              rows={6}
              value={comment}
              onChange={(e) => { setComment(e.target.value); setErrors((er) => ({ ...er, comment: undefined })); }}
              placeholder="Jot down rough notes, for example: good work on the dashboard, a few tasks were late, quiet in stand-ups. The AI coach can turn them into specific feedback."
              className={`input resize-y leading-relaxed ${commentIsAiVersion ? 'border-brand-300 ring-2 ring-brand-500/10 dark:border-brand-500/50' : ''}`}
            />
            {errors.comment && <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">{errors.comment}</p>}

            <button type="button" onClick={runCoach} disabled={ai.status === 'loading' || alreadyImproved} className="btn-ai mt-3 w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
              {ai.status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {ai.status === 'loading' ? 'Reading your notes...' : alreadyImproved ? 'Suggestion in comment' : ai.status === 'done' ? 'Run the coach again' : 'Improve with AI'}
            </button>
            {alreadyImproved && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">The coach suggestion is in the comment box. Review it, use this version, or restore your notes.</p>}

            <AnimatePresence mode="wait">
              {ai.status === 'loading' && (
                <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 space-y-2 rounded-xl border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-500/30 dark:bg-brand-500/10">
                  {[92, 100, 76].map((w, i) => (
                    <div key={i} className="relative h-3 overflow-hidden rounded bg-brand-200/60 dark:bg-brand-500/20" style={{ width: `${w}%` }}>
                      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent dark:via-white/20" />
                    </div>
                  ))}
                  <p className="pt-1 text-sm text-brand-800 dark:text-brand-200">Checking your wording against the scores...</p>
                </motion.div>
              )}
              {ai.status === 'error' && (
                <motion.p key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  {ai.message}
                </motion.p>
              )}
              {ai.status === 'done' && (
                <CoachPanel key="done" data={ai.data} applied={applied} canUndo={backup !== null} onApply={applySuggestion} onUndo={undo} />
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-5 py-4 dark:border-white/10 dark:bg-night-800">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="button" onClick={submit} disabled={saving} className="btn-primary min-w-[10rem]">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {saving ? 'Saving...' : existing ? 'Update review' : 'Submit review'}
          </button>
        </div>
      </motion.aside>
    </div>
  );
}