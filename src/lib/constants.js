import { Gem, CalendarCheck, Users } from 'lucide-react';

export const DIMENSIONS = [
  { key: 'output_quality', label: 'Output Quality', icon: Gem, color: '#6a58f5', hint: 'Accuracy, depth and polish of the work delivered' },
  { key: 'attendance', label: 'Attendance', icon: CalendarCheck, color: '#14b8a6', hint: 'Punctuality, availability and reliability' },
  { key: 'teamwork', label: 'Teamwork', icon: Users, color: '#f59e0b', hint: 'Collaboration, communication and support for others' },
];

export const DIM_BY_KEY = Object.fromEntries(DIMENSIONS.map((d) => [d.key, d]));

export const SCORE_LABELS = {
  1: 'Needs improvement',
  2: 'Below expectations',
  3: 'Meets expectations',
  4: 'Exceeds expectations',
  5: 'Outstanding',
};

// Full class strings so Tailwind can see them.
export const SCORE_STYLES = {
  1: { solid: 'bg-rose-500 text-white', soft: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300', bar: 'bg-rose-500', hex: '#f43f5e' },
  2: { solid: 'bg-orange-500 text-white', soft: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300', bar: 'bg-orange-500', hex: '#f97316' },
  3: { solid: 'bg-amber-500 text-white', soft: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', bar: 'bg-amber-500', hex: '#f59e0b' },
  4: { solid: 'bg-lime-600 text-white', soft: 'bg-lime-50 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300', bar: 'bg-lime-500', hex: '#84cc16' },
  5: { solid: 'bg-emerald-500 text-white', soft: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', bar: 'bg-emerald-500', hex: '#10b981' },
};

export const scoreStyle = (v) => SCORE_STYLES[Math.min(5, Math.max(1, Math.round(v || 1)))];

export const AVATAR_GRADIENTS = [
  'from-brand-500 to-brand-700',
  'from-teal-500 to-teal-700',
  'from-sky-500 to-indigo-600',
  'from-fuchsia-500 to-purple-700',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-700',
  'from-rose-500 to-pink-700',
  'from-cyan-500 to-blue-700',
];
