// Cleans a manager's comment before it is sent to the review coach.
//
// Why: if the textarea already holds a coach-written version and the coach runs again,
// that text would be treated as "rough notes" and wrapped again (greeting + notes + closing
// repeated on every click). This strips the lines the coach itself generates and removes
// repeated sentences, so running the coach is idempotent. Used by the client and the API.

const GENERATED = [
  /^hi [^,.]{1,60}, thank you for your work this month\.?$/i,
  /^let me know how i can support you\.?$/i,
  /^your .{1,60} stood out \(\d\/5\)/i,
  /^the main area to focus on next month is .{1,60} \(\d\/5\)/i,
];

export function cleanNotes(text = '') {
  const flat = String(text).replace(/\s+/g, ' ').trim();
  if (!flat) return '';
  const seen = new Set();
  const out = [];
  for (const sentence of flat.split(/(?<=[.!?])\s+/)) {
    const s = sentence.trim();
    if (!s || GENERATED.some((re) => re.test(s))) continue;
    const key = s.toLowerCase().replace(/[.!?\s]+$/, '');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
  }
  return out.join(' ');
}
