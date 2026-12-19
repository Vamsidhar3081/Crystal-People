import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarRange, Crown, Layers } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import AnimatedNumber from '../components/AnimatedNumber.jsx';
import InsightsCard from '../components/InsightsCard.jsx';
import TrendChart from '../components/TrendChart.jsx';
import Timeline from '../components/Timeline.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { Gem } from '../components/Logo.jsx';
import { EmptyState, ErrorState } from '../components/Notices.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useReviews } from '../hooks/useReviews.js';
import { MANAGER } from '../lib/users.js';
import { DIMENSIONS, SCORE_LABELS, scoreStyle } from '../lib/constants.js';
import { computeStats, round1 } from '../../shared/analytics.js';
import { formatMonth, greeting } from '../lib/dates.js';

const arrowFor = (d) => (d > 0 ? ArrowUpRight : d < 0 ? ArrowDownRight : ArrowRight);
const toneFor = (d) => (d > 0 ? 'text-emerald-600 dark:text-emerald-400' : d < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400');

// Rendered only while someone is signed in (it can still be on screen for a moment during sign-out).
export default function EmployeeDashboard() {
  const { user } = useAuth();
  return user ? <EmployeeView user={user} /> : null;
}

function EmployeeView({ user }) {
  const { reviews, loading, error, reload } = useReviews(user.id);
  const stats = useMemo(() => computeStats(reviews), [reviews]);
  const first = user.name.split(' ')[0];

  return (
    <AppShell>
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">{greeting()}, {first}</h1>
      <p className="mt-1 text-slate-500 dark:text-slate-400">Here is how your monthly check-ins are going.</p>

      {error ? (
        <div className="mt-10"><ErrorState message={error} onRetry={reload} /></div>
      ) : loading ? (
        <div className="mt-8 space-y-6">
          <Skeleton className="h-44" />
          <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}</div>
          <Skeleton className="h-64" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="mt-10"><EmptyState title="No reviews yet" body="Your manager has not submitted a review for you. Once they do, your scores, feedback and growth insights will show up here." /></div>
      ) : (
        <div className="mt-8 space-y-6">
          <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="facet relative overflow-hidden bg-brand-800 p-6 text-white sm:p-8">
            <div aria-hidden="true" className="absolute -right-10 -top-8 opacity-[0.13]"><Gem size={300} /></div>
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-md">
                <p className="text-brand-200">{formatMonth(stats.lastMonth)} overall</p>
                <p className="mt-1 flex items-baseline gap-2 font-display text-6xl font-bold">
                  <AnimatedNumber value={stats.latestOverall} />
                  <span className="text-2xl font-semibold text-brand-300">/ 5</span>
                </p>
                <p className="mt-2 text-lg text-brand-100">{SCORE_LABELS[Math.round(stats.latestOverall)]}</p>
              </div>
              <dl className="grid grid-cols-3 gap-6 text-center sm:gap-10">
                <div>
                  <dt className="flex items-center justify-center gap-1.5 text-sm text-brand-200"><Layers className="h-4 w-4" />Reviews</dt>
                  <dd className="mt-1 font-display text-3xl font-bold">{stats.count}</dd>
                </div>
                <div>
                  <dt className="flex items-center justify-center gap-1.5 text-sm text-brand-200"><CalendarRange className="h-4 w-4" />Average</dt>
                  <dd className="mt-1 font-display text-3xl font-bold">{round1(stats.overallAvg).toFixed(1)}</dd>
                </div>
                <div>
                  <dt className="flex items-center justify-center gap-1.5 text-sm text-brand-200"><Crown className="h-4 w-4" />Best month</dt>
                  <dd className="mt-1 font-display text-3xl font-bold">{formatMonth(stats.bestMonth).split(' ')[0].slice(0, 3)}</dd>
                </div>
              </dl>
            </div>
          </motion.section>

          <InsightsCard employee={user} reviews={reviews} />

          <div className="grid gap-4 md:grid-cols-3">
            {DIMENSIONS.map((d, i) => {
              const v = stats.dimLatest[d.key];
              const delta = stats.dimDelta[d.key];
              const Arrow = arrowFor(delta);
              return (
                <motion.div key={d.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08, duration: 0.4 }} className="surface p-5">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${d.color}1f`, color: d.color }}><d.icon className="h-4 w-4" /></span>
                      {d.label}
                    </p>
                    {stats.count > 1 && (
                      <span className={`flex items-center gap-0.5 text-sm font-semibold ${toneFor(delta)}`}><Arrow className="h-4 w-4" />{delta > 0 ? '+' : ''}{delta}</span>
                    )}
                  </div>
                  <p className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">{v}<span className="text-lg font-semibold text-slate-400"> / 5</span></p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(v / 5) * 100}%` }} transition={{ duration: 0.9, delay: 0.3 + i * 0.08, ease: 'easeOut' }} className={`h-full rounded-full ${scoreStyle(v).bar}`} />
                  </div>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Your average: {round1(stats.dimAvg[d.key]).toFixed(1)}</p>
                </motion.div>
              );
            })}
          </div>

          {stats.count > 1 && (
            <section className="surface p-5">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Your score trend</h2>
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Tap a label to show or hide a line</p>
              <TrendChart series={stats.series} />
            </section>
          )}

          <section>
            <h2 className="mb-5 font-display text-xl font-bold text-slate-900 dark:text-white">Feedback timeline</h2>
            <Timeline reviews={reviews} managerName={MANAGER.name} />
          </section>
        </div>
      )}
    </AppShell>
  );
}