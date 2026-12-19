// Vercel serverless function: the only place that talks to the LLM.
// The Groq key lives in an environment variable and never reaches the browser.
import { computeStats, DIM_KEYS, DIM_LABELS, round1, monthLabel } from '../shared/analytics.js';
import { cleanNotes } from '../shared/notes.js';
import { analyzeNotes, coachFallback, insightsFallback } from './_fallback.js';


const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = () => process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const isGptOss = (m) => m.startsWith('openai/gpt-oss');

class AIError extends Error {
  constructor(code, message, status = null) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

// Dev only: show Groq's error in the API response so problems are easy to diagnose.
const debugInfo = (err) =>
  process.env.NODE_ENV === 'production'
    ? {}
    : { status: err.status ?? null, detail: String(err.message || '').slice(0, 300) };

// ---------- helpers ----------
const str = (v, max = 600) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const arr = (v) => (Array.isArray(v) ? v : []);
const isScore = (n) => Number.isInteger(n) && n >= 1 && n <= 5;

async function callGroq(messages, maxTokens = 800) {
  const startedAt = Date.now();
  console.info('[ai:groq] request started', { model: MODEL() });
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    console.error('[ai:groq] key is not configured');
    throw new AIError('no_key', 'GROQ_API_KEY is not configured');
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
            body: JSON.stringify({
        model: MODEL(),
        messages,
        temperature: 0.3,
        response_format: { type: 'json_object' },
        // GPT-OSS is a reasoning model: reasoning tokens count toward the limit,
        // so give it extra room and keep reasoning short.
        ...(isGptOss(MODEL())
          ? { max_completion_tokens: maxTokens + 1500, reasoning_effort: 'low' }
          : { max_tokens: maxTokens }),
      }),
      signal: ctrl.signal,
    });
    console.info('[ai:groq] response received', { status: res.status, durationMs: Date.now() - startedAt });
    if (res.status === 429) throw new AIError('rate_limited', 'Groq rate limit reached', res.status);
        if (!res.ok) {
      let detail = '';
      try { detail = (await res.json())?.error?.message || ''; } catch { /* ignore */ }
      console.error('[ai:groq] request rejected', { status: res.status, detail });
      throw new AIError('upstream', detail || `Groq responded with ${res.status}`, res.status);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) {
      console.error('[ai:groq] response contained no message content');
      throw new AIError('empty', 'Empty AI response', res.status);
    }
    try {
      return JSON.parse(text);
    } catch {
      console.error('[ai:groq] response content was not valid JSON');
      throw new AIError('bad_json', 'AI returned invalid JSON', res.status);
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      console.error('[ai:groq] request timed out', { durationMs: Date.now() - startedAt });
      throw new AIError('timeout', 'AI request timed out');
    }
    if (!(err instanceof AIError)) {
      console.error('[ai:groq] network or response processing failed', { errorName: err.name });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// ---------- Review Coach (manager) ----------
const COACH_SYSTEM = `You are a performance-review writing coach for managers at a small company.
Turn the manager's rough notes into specific, constructive, respectful feedback written to the employee in the second person ("you").

Rules:
1. Use ONLY facts present in the notes and scores. Never invent incidents, numbers, deadlines or project names. Never insert bracketed placeholders or ask the manager to fill in missing facts. If the notes lack a concrete example, keep the feedback general and flag the lack of detail as vague when appropriate.
2. Match the tone to the scores: 4-5 means specific recognition, 3 means balanced, 1-2 means direct and kind with one clear expectation for next month.
3. 70 to 130 words, plain paragraphs. No bullet points, no headings, and do not include numeric score ratings in the employee-facing comment.
4. Flag vague, harsh or potentially biased wording found in the ORIGINAL notes (quote the phrase and suggest a fix). Return at most 4 flags and an empty array if the notes are fine.
5. Check whether the notes agree with the scores (for example a low Teamwork score but only praise, or high scores with mostly criticism). Also note any low-scored dimension that the notes never mention.

Respond with JSON only, in exactly this shape:
{"improved_comment": string, "consistency": {"status": "consistent" | "mismatch", "summary": string, "issues": string[]}, "flags": [{"type": "vague" | "harsh" | "biased", "text": string, "suggestion": string}]}`;

function sanitizeCoachInput(p = {}) {
  const scores = p.scores || {};
  if (!DIM_KEYS.every((k) => isScore(scores[k]))) throw new AIError('bad_input', 'Scores must be whole numbers from 1 to 5');
  // Drop anything the coach wrote earlier so re-running it never stacks text.
  const notes = cleanNotes(str(p.notes, 3000)).slice(0, 1500);
  if (notes.length < 10) throw new AIError('bad_input', 'Add a few rough notes first');
  return {
    employeeName: str(p.employeeName, 80),
    role: str(p.role, 80),
    month: str(p.month, 30),
    scores: { output_quality: scores.output_quality, attendance: scores.attendance, teamwork: scores.teamwork },
    notes,
  };
}

function cleanCoach(raw, fallbackInput) {
  const improved = str(raw?.improved_comment, 1400)
    .replace(/\s*\([1-5]\s*\/\s*5\)/gi, '')
    .replace(/\s+([,.;!?])/g, '$1')
    .trim();
  if (!improved) throw new AIError('bad_json', 'Missing improved comment');
  if (/\[[^\]]+\]/.test(improved)) throw new AIError('bad_json', 'Coach returned an unresolved placeholder');
  return {
    improved_comment: improved,
    consistency: {
      status: raw?.consistency?.status === 'mismatch' ? 'mismatch' : 'consistent',
      summary: str(raw?.consistency?.summary, 260),
      issues: arr(raw?.consistency?.issues).map((i) => str(i, 220)).filter(Boolean).slice(0, 4),
    },
    flags: arr(raw?.flags)
      .slice(0, 4)
      .map((f) => ({
        type: ['vague', 'harsh', 'biased'].includes(f?.type) ? f.type : 'vague',
        text: str(f?.text, 140),
        suggestion: str(f?.suggestion, 220),
      }))
      .filter((f) => f.text),
  };
}

async function runCoach(payload) {
  const input = sanitizeCoachInput(payload);
  try {
    const raw = await callGroq(
      [
        { role: 'system', content: COACH_SYSTEM },
        { role: 'user', content: JSON.stringify({ employee: input.employeeName, role: input.role, month: input.month, scores: input.scores, scale: '1 = needs improvement, 5 = outstanding', manager_notes: input.notes }) },
      ],
      700,
    );
    const result = cleanCoach(raw, input);
    const notesCheck = analyzeNotes(input).consistency;
    if (notesCheck.status === 'mismatch') {
      result.consistency = {
        status: 'mismatch',
        summary: notesCheck.summary,
        issues: [...new Set([...result.consistency.issues, ...notesCheck.issues])].slice(0, 4),
      };
    }
    return { source: 'ai', model: MODEL(), ...result };
  } catch (err) {
    if (err.code === 'bad_input') {
      console.warn('[ai:coach] request rejected', { reason: err.code });
      throw err;
    }
    console.warn('[ai:coach] using fallback', { reason: err.code || 'unavailable', status: err.status });
       return { source: 'fallback', reason: err.code || 'unavailable', ...debugInfo(err), ...coachFallback(input) };
  }
}

// ---------- Growth Insights (employee) ----------
const INSIGHTS_SYSTEM = `You are a career-growth coach analysing one employee's monthly performance reviews.
Everything you write must come from the data provided - cite months and scores. Never invent facts, projects or events. Address the employee as "you". Be concise, practical and encouraging without flattery.
The strongest and focus dimensions have already been computed; use them exactly as given. Use the manager comments to explain WHY, and to shape the goal and actions. If all_areas_strong is true, never describe the focus dimension as a weakness or a problem: present it as the next area to stretch, and make the goal about staying consistent, mentoring others or taking on a bigger challenge.

Respond with JSON only, in exactly this shape:
{"headline": string (max 14 words), "trend_summary": string (2 sentences), "strongest_evidence": string (1 sentence), "focus_why": string (1-2 sentences), "suggested_goal": string (one specific, measurable goal for next month), "actions": string[] (exactly 3 short, practical actions)}`;

function sanitizeReviews(list) {
  return arr(list)
    .filter((r) => r && typeof r.review_month === 'string' && /^\d{4}-\d{2}-01$/.test(r.review_month) && DIM_KEYS.every((k) => isScore(r[k])))
    .slice(-24)
    .map((r) => ({ review_month: r.review_month, output_quality: r.output_quality, attendance: r.attendance, teamwork: r.teamwork, comment: str(r.comment, 500) }));
}

// Prefer the database as the source of truth; fall back to what the client sent.
async function loadReviews(employeeId, provided) {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (url && key && /^emp-\d{2}$/.test(employeeId)) {
    try {
      const r = await fetch(
        `${url}/rest/v1/reviews?employee_id=eq.${employeeId}&select=review_month,output_quality,attendance,teamwork,comment&order=review_month.asc&limit=24`,
        { headers: { apikey: key, Authorization: `Bearer ${key}` } },
      );
      if (r.ok) {
        const rows = sanitizeReviews(await r.json());
        console.info('[ai:insights] Supabase reviews loaded', { count: rows.length });
        if (rows.length) return { rows, from: 'database' };
      } else {
        console.warn('[ai:insights] Supabase request failed', { status: r.status });
      }
    } catch (err) {
      console.warn('[ai:insights] Supabase request could not complete', { errorName: err.name });
      /* fall through to client-provided data */
    }
  }
  const rows = sanitizeReviews(provided);
  console.info('[ai:insights] using client-provided reviews', { count: rows.length });
  return { rows, from: 'client' };
}

async function runInsights(payload = {}) {
  const employeeId = str(payload.employeeId, 20);
  const firstName = str(payload.employeeName, 80).split(' ')[0] || 'there';
  const { rows, from } = await loadReviews(employeeId, payload.reviews);
  if (!rows.length) throw new AIError('bad_input', 'No reviews found for this employee yet');

  const stats = computeStats(rows);
  const base = insightsFallback({ stats, firstName });

  try {
    const raw = await callGroq(
      [
        { role: 'system', content: INSIGHTS_SYSTEM },
        {
          role: 'user',
          content: JSON.stringify({
            employee_first_name: firstName,
            role: str(payload.role, 80),
            review_count: stats.count,
            computed: {
              trend: stats.trend,
              total_change_in_overall: round1(stats.change),
              latest_overall: round1(stats.latestOverall),
              average_by_dimension: Object.fromEntries(DIM_KEYS.map((k) => [DIM_LABELS[k], round1(stats.dimAvg[k])])),
              all_areas_strong: stats.dimAvg[stats.weakest] >= 4.5,
              strongest_dimension: DIM_LABELS[stats.strongest],
              focus_dimension: DIM_LABELS[stats.weakest],
            },
            reviews: rows.slice(-8).map((r) => ({
              month: monthLabel(r.review_month),
              output_quality: r.output_quality,
              attendance: r.attendance,
              teamwork: r.teamwork,
              manager_comment: r.comment,
            })),
          }),
        },
      ],
      800,
    );

    const actions = arr(raw.actions).map((a) => str(a, 200)).filter(Boolean).slice(0, 3);
    if (!str(raw.trend_summary, 400) || actions.length < 2) throw new AIError('bad_json', 'Incomplete insights');

    // Names, numbers and trend labels always come from our own maths; the LLM supplies the explanations.
    return {
      source: 'ai',
      model: MODEL(),
      dataFrom: from,
      headline: str(raw.headline, 140) || base.headline,
      trend: { ...base.trend, summary: str(raw.trend_summary, 420) },
      strongest: { ...base.strongest, evidence: str(raw.strongest_evidence, 260) || base.strongest.evidence },
      focus: { ...base.focus, why: str(raw.focus_why, 320) || base.focus.why },
      goal: str(raw.suggested_goal, 260) || base.goal,
      actions,
      stats: { count: stats.count, overallAvg: round1(stats.overallAvg), latestOverall: round1(stats.latestOverall) },
    };
  } catch (err) {
    console.warn('[ai:insights] using fallback', { reason: err.code || 'unavailable', status: err.status });
    return {
      source: 'fallback',
      reason: err.code || 'unavailable',
      ...debugInfo(err),
      dataFrom: from,
      ...base,
      stats: { count: stats.count, overallAvg: round1(stats.overallAvg), latestOverall: round1(stats.latestOverall) },
    };
  }
}

// ---------- handler ----------
export default async function handler(req, res) {
  console.info('[api/ai] request received', { method: req.method });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const { action, payload } = body || {};
  const actionName = action === 'coach' || action === 'insights' ? action : 'unknown';
  console.info('[api/ai] dispatching', { action: actionName });

  try {
    if (action === 'coach') {
      const result = await runCoach(payload);
      console.info('[api/ai] request completed', { action, source: result.source, reason: result.reason || null });
      return res.status(200).json(result);
    }
    if (action === 'insights') {
      const result = await runInsights(payload);
      console.info('[api/ai] request completed', { action, source: result.source, reason: result.reason || null });
      return res.status(200).json(result);
    }
    console.warn('[api/ai] rejected unknown action');
    return res.status(400).json({ error: 'Unknown action' });
  } catch (err) {
    if (err.code === 'bad_input') {
      console.warn('[api/ai] request rejected', { action: actionName, reason: err.code });
      return res.status(400).json({ error: err.message });
    }
    console.error('[api/ai] request failed', { action: actionName, code: err.code || 'unknown', errorName: err.name });
    return res.status(500).json({ error: 'Something went wrong while generating AI output.' });
  }
}