import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DIMENSIONS } from '../lib/constants.js';
import { formatMonthShort } from '../lib/dates.js';

const SERIES = [
  { key: 'overall', label: 'Overall', color: '#10b981', width: 3 },
  ...DIMENSIONS.map((d) => ({ key: d.key, label: d.label, color: d.color, width: 2 })),
];

function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lift dark:border-white/10 dark:bg-night-700">
      <p className="mb-1 font-semibold text-slate-900 dark:text-white">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center justify-between gap-4 text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: p.color }} />{p.name}</span>
          <span className="font-semibold tabular-nums">{Number(p.value).toFixed(1)}</span>
        </p>
      ))}
    </div>
  );
}

export default function TrendChart({ series, height = 260, lines = SERIES }) {
  const [hidden, setHidden] = useState({});
  const data = series.map((s) => ({ ...s, label: formatMonthShort(s.month) }));
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {lines.map((l) => {
          const off = hidden[l.key];
          return (
            <button
              key={l.key}
              type="button"
              aria-pressed={!off}
              onClick={() => setHidden((h) => ({ ...h, [l.key]: !h[l.key] }))}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition ${off ? 'border-slate-200 text-slate-400 dark:border-white/10' : 'border-transparent bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200'}`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: off ? '#cbd5e1' : l.color }} />
              {l.label}
            </button>
          );
        })}
      </div>
      <div className="text-slate-400" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="currentColor" strokeOpacity={0.15} vertical={false} />
            <XAxis dataKey="label" tick={{ fill: 'currentColor', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: 'currentColor', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} cursor={{ stroke: 'currentColor', strokeOpacity: 0.2 }} />
            {lines.map((l) => (
              <Line key={l.key} type="monotone" dataKey={l.key} name={l.label} stroke={l.color} strokeWidth={l.width} hide={Boolean(hidden[l.key])} dot={{ r: 3, strokeWidth: 0, fill: l.color }} activeDot={{ r: 5 }} animationDuration={1000} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
