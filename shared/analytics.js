// Pure helpers shared by the React app and the serverless AI function.
// Keeping the maths in one place means the UI and the AI always agree.

export const DIM_KEYS = ['output_quality', 'attendance', 'teamwork'];
export const DIM_LABELS = {
  output_quality: 'Output Quality',
  attendance: 'Attendance',
  teamwork: 'Teamwork',
};

export const overall = (r) => (r.output_quality + r.attendance + r.teamwork) / 3;
export const round1 = (n) => Math.round(n * 10) / 10;
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

export function monthLabel(key) {
  return new Date(`${key}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function sortAsc(reviews) {
  return [...reviews].sort((a, b) => a.review_month.localeCompare(b.review_month));
}

// Least-squares slope of a series (change per month).
function slope(values) {
  const n = values.length;
  if (n < 2) return 0;
  const xs = values.map((_, i) => i);
  const mx = mean(xs);
  const my = mean(values);
  let num = 0;
  let den = 0;
  xs.forEach((x, i) => {
    num += (x - mx) * (values[i] - my);
    den += (x - mx) ** 2;
  });
  return num / den;
}

export function computeStats(reviews) {
  const rs = sortAsc(reviews);
  const n = rs.length;
  if (!n) return { count: 0 };

  const overalls = rs.map(overall);
  const dimAvg = {};
  const dimLatest = {};
  const dimDelta = {};
  DIM_KEYS.forEach((k) => {
    dimAvg[k] = mean(rs.map((r) => r[k]));
    dimLatest[k] = rs[n - 1][k];
    dimDelta[k] = n > 1 ? rs[n - 1][k] - rs[n - 2][k] : 0;
  });

  // Total drift across the whole history, smoothed so one odd month does not flip the label.
  const change = n > 1 ? slope(overalls) * (n - 1) : 0;
  const trend = n < 2 ? 'insufficient' : change >= 0.3 ? 'improving' : change <= -0.3 ? 'declining' : 'stable';

  const ranked = [...DIM_KEYS].sort((a, b) => dimAvg[b] - dimAvg[a] || dimLatest[b] - dimLatest[a]);
  const bestIdx = overalls.indexOf(Math.max(...overalls));

  return {
    count: n,
    firstMonth: rs[0].review_month,
    lastMonth: rs[n - 1].review_month,
    overallAvg: mean(overalls),
    latestOverall: overalls[n - 1],
    previousOverall: n > 1 ? overalls[n - 2] : null,
    delta: n > 1 ? overalls[n - 1] - overalls[n - 2] : 0,
    change,
    trend,
    dimAvg,
    dimLatest,
    dimDelta,
    strongest: ranked[0],
    weakest: ranked[ranked.length - 1],
    bestMonth: rs[bestIdx].review_month,
    series: rs.map((r, i) => ({
      month: r.review_month,
      overall: overalls[i],
      output_quality: r.output_quality,
      attendance: r.attendance,
      teamwork: r.teamwork,
    })),
  };
}
