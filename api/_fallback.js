// Deterministic, rule-based versions of both AI features.
// Used when the LLM is unavailable (no key, rate limit, timeout) so the product never dead-ends.
import { DIM_KEYS, DIM_LABELS, round1, monthLabel } from '../shared/analytics.js';

const POSITIVE = ['good', 'great', 'excellent', 'amazing', 'awesome', 'outstanding', 'fantastic', 'impressive', 'strong', 'solid', 'perfect', 'reliable', 'consistent', 'exceeds', 'well done', 'happy'];
const NEGATIVE = ['bad', 'poor', 'late', 'lazy', 'careless', 'weak', 'missed', 'slow', 'issue', 'issues', 'problem', 'problems', 'unreliable', 'sloppy', 'disappointing', 'delay', 'delayed', 'mistake', 'mistakes', 'error', 'errors', 'absent', 'lacking', 'struggle', 'struggles', 'behind', 'conflict', 'rude', 'not good', 'needs improvement'];
const VAGUE = ['good work', 'nice work', 'good job', 'great job', 'ok', 'okay', 'fine', 'average', 'decent', 'needs improvement', 'keep it up', 'few tasks', 'some tasks', 'sometimes', 'stuff', 'things', 'not bad', 'satisfactory', 'as usual'];
const HARSH = ['lazy', 'useless', 'stupid', 'careless', 'sloppy', 'incompetent', 'hopeless', 'terrible', 'pathetic', 'irresponsible', 'always late', 'never listens'];
const SOFTENED = {
  lazy: 'inconsistent',
  useless: 'not effective',
  stupid: 'unhelpful',
  careless: 'inaccurate',
  sloppy: 'inconsistent',
  incompetent: 'still developing',
  hopeless: 'challenging',
  terrible: 'below expectations',
  pathetic: 'concerning',
  irresponsible: 'inconsistent',
  'always late': 'often late',
  'never listens': 'does not consistently listen',
};

const TOPIC = {
  output_quality: /output|quality|deliver|task|project|bug|code|design|report|accura|rework|defect/i,
  attendance: /attend|late|leave|punctual|absent|present|on time|availab|stand-?up/i,
  teamwork: /team|collab|communicat|support|help|colleague|peer|stakeholder|mentor|share/i,
};

const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const found = (text, words) => words.filter((w) => new RegExp(`\\b${esc(w)}\\b`, 'i').test(text));

export function analyzeNotes({ notes, scores }) {
  const text = notes || '';
  const pos = found(text, POSITIVE);
  const neg = found(text, NEGATIVE);
  const clauses = text.split(/[,.!?;]|\b(?:and|but|while|whereas)\b/i).map((part) => part.trim()).filter(Boolean);
  const avg = (scores.output_quality + scores.attendance + scores.teamwork) / 3;
  const issues = [];

  if (avg <= 2.5 && neg.length === 0 && pos.length > 0) {
    issues.push('Scores are low, but the comment contains only praise.');
  }
  if (avg >= 4 && neg.length > pos.length) {
    issues.push('Scores are high, but the comment reads as mostly critical.');
  }
  DIM_KEYS.forEach((k) => {
    const praisesDimension = clauses.some((clause) => TOPIC[k].test(clause) && found(clause, POSITIVE).length > 0);
    const criticizesDimension = clauses.some((clause) => TOPIC[k].test(clause) && found(clause, NEGATIVE).length > 0);
    if (scores[k] <= 2 && praisesDimension && !criticizesDimension) {
      issues.push(`${DIM_LABELS[k]} is rated low, but the notes describe it positively.`);
    }
    if (scores[k] >= 4 && criticizesDimension && !praisesDimension) {
      issues.push(`${DIM_LABELS[k]} is rated high, but the notes describe it negatively.`);
    }
    if (scores[k] <= 2 && !TOPIC[k].test(text)) {
      issues.push(`${DIM_LABELS[k]} was scored ${scores[k]}/5, but the comment does not mention it.`);
    }
  });

  const flags = [];
  found(text, HARSH).forEach((w) =>
    flags.push({ type: 'harsh', text: w, suggestion: `Replace "${w}" with the specific behaviour you saw and its impact.` }),
  );
  found(text, VAGUE).slice(0, 3).forEach((w) =>
    flags.push({ type: 'vague', text: w, suggestion: 'Say what happened, when, and what you would like to see instead.' }),
  );
  if (text.trim().split(/\s+/).filter(Boolean).length < 12) {
    flags.push({ type: 'vague', text: 'Very short comment', suggestion: 'Add at least one concrete example for the areas you scored.' });
  }

  return {
    consistency: {
      status: issues.length ? 'mismatch' : 'consistent',
      summary: issues.length ? 'The comment may not match the scores you gave.' : 'The comment is consistent with the scores.',
      issues,
    },
    flags: flags.slice(0, 5),
  };
}

export function coachFallback(p) {
  const { consistency, flags } = analyzeNotes(p);
  const first = (p.employeeName || '').split(' ')[0] || 'there';
  const s = p.scores;
  const ranked = [...DIM_KEYS].sort((a, b) => s[b] - s[a]);
  const top = ranked[0];
  const low = ranked[ranked.length - 1];
  let cleaned = (p.notes || '').trim().replace(/\s+/g, ' ');
  HARSH.forEach((w) => {
    cleaned = cleaned.replace(new RegExp(`\\b${esc(w)}\\b`, 'gi'), SOFTENED[w]);
  });
  const sentence = cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) + (/[.!?]$/.test(cleaned) ? '' : '.') : '';

  const parts = [`Hi ${first}, thank you for your work this month.`];
  if (sentence) parts.push(sentence);
  if (s[top] >= 4) parts.push(`Your ${DIM_LABELS[top].toLowerCase()} stood out this month.`);
  if (s[low] <= 3 && low !== top) {
    parts.push(`The main area to focus on next month is ${DIM_LABELS[low].toLowerCase()}. Let's agree on one action to improve it.`);
  }
  parts.push('Let me know how I can support you.');
  return { improved_comment: parts.join(' '), consistency, flags };
}

const trendWord = { improving: 'improving', declining: 'declining', stable: 'holding steady', insufficient: 'too new to call' };

export function insightsFallback({ stats, firstName }) {
  const s = stats;
  const st = DIM_LABELS[s.strongest];
  const wk = DIM_LABELS[s.weakest];
  const first = monthLabel(s.firstMonth);
  const last = monthLabel(s.lastMonth);
  const startOverall = s.series[0].overall;

  const headline =
    s.trend === 'improving' ? `${firstName}, your scores are moving in the right direction`
    : s.trend === 'declining' ? `${firstName}, your recent scores need some attention`
    : s.trend === 'stable' ? `${firstName}, you are delivering a steady performance`
    : `${firstName}, your first review is in - let's build on it`;

  const summary = s.count > 1
    ? `Your overall score went from ${round1(startOverall)} in ${first} to ${round1(s.latestOverall)} in ${last}, so your trend is ${trendWord[s.trend]}. Your best month was ${monthLabel(s.bestMonth)}.`
    : `You have one review so far, with an overall score of ${round1(s.latestOverall)}. More months will make the trend clearer.`;

  const goal = s.dimLatest[s.weakest] >= 5
    ? `Keep every area at 4 or above next month and agree a stretch goal with your manager.`
    : `Raise ${wk} from ${s.dimLatest[s.weakest]} to ${Math.min(5, s.dimLatest[s.weakest] + 1)} in your next review.`;

  return {
    headline,
    trend: { label: s.trend, change: round1(s.change), summary },
    strongest: { key: s.strongest, label: st, avg: round1(s.dimAvg[s.strongest]), evidence: `${st} is your highest area, averaging ${round1(s.dimAvg[s.strongest])}/5 across ${s.count} review${s.count > 1 ? 's' : ''}.` },
    focus: { key: s.weakest, label: wk, avg: round1(s.dimAvg[s.weakest]), why: `${wk} is your lowest area, averaging ${round1(s.dimAvg[s.weakest])}/5 and scoring ${s.dimLatest[s.weakest]}/5 most recently.` },
    goal,
    actions: [
      `Ask your manager for one concrete example of what a 5/5 in ${wk} looks like.`,
      `Pick one small habit that improves ${wk.toLowerCase()} and track it weekly.`,
      `Keep doing what works in ${st.toLowerCase()} and share it with a teammate.`,
    ],
  };
}
