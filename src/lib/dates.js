export const monthKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;

const parse = (key) => new Date(`${key}T00:00:00`);

export const formatMonth = (key) => parse(key).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
export const formatMonthShort = (key) => parse(key).toLocaleDateString('en-US', { month: 'short' });
export const formatMonthYearShort = (key) => parse(key).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
export const formatDate = (ts) =>
  new Date(ts).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

// Most recent first: [current, previous, ...]
export function recentMonths(n = 6) {
  const out = [];
  const d = new Date();
  d.setDate(1);
  for (let i = 0; i < n; i += 1) {
    out.push(monthKey(new Date(d.getFullYear(), d.getMonth() - i, 1)));
  }
  return out;
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
