import { scoreStyle } from '../lib/constants.js';

export default function ScoreBadge({ value, size = 'md' }) {
  const s = scoreStyle(value);
  const dims = size === 'lg' ? 'h-12 min-w-[3rem] px-3 text-lg' : size === 'sm' ? 'h-6 min-w-[1.75rem] px-1.5 text-xs' : 'h-8 min-w-[2.25rem] px-2 text-sm';
  return (
    <span className={`inline-flex items-center justify-center rounded-lg font-bold tabular-nums ${dims} ${s.solid}`}>
      {Number(value).toFixed(1)}
    </span>
  );
}
