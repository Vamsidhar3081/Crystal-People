import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ClipboardCheck, ClipboardList, Search, SearchX, Star } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import StatCard from '../components/StatCard.jsx';
import EmployeeCard from '../components/EmployeeCard.jsx';
import ReviewDrawer from '../components/ReviewDrawer.jsx';
import TrendChart from '../components/TrendChart.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Avatar from '../components/Avatar.jsx';
import { ErrorState } from '../components/Notices.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useReviews } from '../hooks/useReviews.js';
import { EMPLOYEES } from '../lib/users.js';
import { formatMonth, greeting, recentMonths } from '../lib/dates.js';
import { overall, round1 } from '../../shared/analytics.js';

const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

// Rendered only while someone is signed in (it can still be on screen for a moment during sign-out).
export default function ManagerDashboard() {
  const { user } = useAuth();
  return user ? <ManagerView user={user} /> : null;
}

function ManagerView({ user }) {
  const { reviews, loading, error, reload, setReviews } = useReviews();
  const months = useMemo(() => recentMonths(6), []);
  const [month, setMonth] = useState(months[0]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeId, setActiveId] = useState(null);

  const closeDrawer = useCallback(() => setActiveId(null), []);

  // Reviews per employee, newest first, limited to the selected month and earlier.
  const byEmp = useMemo(() => {
    const m = Object.fromEntries(EMPLOYEES.map((e) => [e.id, []]));
    reviews.filter((r) => r.review_month <= month).forEach((r) => m[r.employee_id]?.push(r));
    Object.values(m).forEach((l) => l.sort((a, b) => b.review_month.localeCompare(a.review_month)));
    return m;
  }, [reviews, month]);

  const currentOf = (id) => byEmp[id].find((r) => r.review_month === month) || null;

  const done = EMPLOYEES.filter((e) => currentOf(e.id)).length;
  const pending = EMPLOYEES.length - done;
  const monthReviews = reviews.filter((r) => r.review_month === month);
  const teamAvg = mean(monthReviews.map(overall));

  const attention = useMemo(() => {
    const out = [];
    EMPLOYEES.forEach((e) => {
      const [latest, prev] = byEmp[e.id];
      if (!latest) return;
      const o = overall(latest);
      const d = prev ? o - overall(prev) : 0;
      if (o <= 2.5) out.push({ e, reason: `Overall ${round1(o)} in the latest review`, sev: o });
      else if (d <= -0.7) out.push({ e, reason: `Dropped ${round1(Math.abs(d))} points since last month`, sev: 3 + d });
    });
    return out.sort((a, b) => a.sev - b.sev);
  }, [byEmp]);

  const teamSeries = useMemo(() => {
    const keys = [...new Set(reviews.map((r) => r.review_month))].sort();
    return keys.map((k) => {
      const rs = reviews.filter((r) => r.review_month === k);
      return {
        month: k,
        overall: mean(rs.map(overall)),
        output_quality: mean(rs.map((r) => r.output_quality)),
        attendance: mean(rs.map((r) => r.attendance)),
        teamwork: mean(rs.map((r) => r.teamwork)),
      };
    });
  }, [reviews]);

  const list = EMPLOYEES.filter((e) => {
    const q = query.trim().toLowerCase();
    if (q && !`${e.name} ${e.title} ${e.department}`.toLowerCase().includes(q)) return false;
    if (filter === 'pending') return !currentOf(e.id);
    if (filter === 'reviewed') return Boolean(currentOf(e.id));
    return true;
  }).sort((a, b) => Number(Boolean(currentOf(a.id))) - Number(Boolean(currentOf(b.id))) || a.name.localeCompare(b.name));

  const active = EMPLOYEES.find((e) => e.id === activeId);

  const onSaved = (saved) => {
    setReviews((prev) => [saved, ...prev.filter((r) => !(r.employee_id === saved.employee_id && r.review_month === saved.review_month))]);
    setActiveId(null);
  };

  const tabs = [
    { id: 'all', label: 'Everyone', n: EMPLOYEES.length },
    { id: 'pending', label: 'Pending', n: pending },
    { id: 'reviewed', label: 'Reviewed', n: done },
  ];

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">{greeting()}, {user.name.split(' ')[0]}</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {loading ? 'Loading your team...' : pending === 0 ? `All ${EMPLOYEES.length} reviews for ${formatMonth(month)} are in. Nice work.` : `${pending} of ${EMPLOYEES.length} reviews still to write for ${formatMonth(month)}.`}
          </p>
        </div>
        <div>
          <label htmlFor="month" className="sr-only">Review month</label>
          <select id="month" value={month} onChange={(e) => setMonth(e.target.value)} className="input !w-auto min-w-[11rem] font-medium">
            {months.map((m, i) => <option key={m} value={m}>{formatMonth(m)}{i === 0 ? ' (current)' : ''}</option>)}
          </select>
        </div>
      </div>

      {error ? (
        <div className="mt-10"><ErrorState message={error} onRetry={reload} /></div>
      ) : loading ? (
        <div className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[132px]" />)}</div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-[190px]" />)}</div>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={ClipboardCheck} label="Reviews done" value={done} suffix={`/ ${EMPLOYEES.length}`} note={`${Math.round((done / EMPLOYEES.length) * 100)}% complete`} tone="teal" />
            <StatCard icon={ClipboardList} label="Still pending" value={pending} note={pending ? 'Open a card to start' : 'Nothing left'} tone="amber" />
            <StatCard icon={Star} label="Team average" value={monthReviews.length ? teamAvg : '-'} decimals={1} suffix={monthReviews.length ? '/ 5' : ''} note={monthReviews.length ? `Across ${monthReviews.length} review${monthReviews.length > 1 ? 's' : ''}` : 'No reviews yet this month'} />
            <StatCard icon={AlertTriangle} label="Needs attention" value={attention.length} note={attention.length ? 'Low or sharply dropping scores' : 'No concerns flagged'} tone="rose" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <section className="surface p-5 lg:col-span-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Team trend</h2>
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Average score across everyone reviewed each month</p>
              {teamSeries.length > 1 ? <TrendChart series={teamSeries} height={230} /> : <p className="py-10 text-center text-slate-500">The trend appears once two months of reviews exist.</p>}
            </section>
            <section className="surface p-5">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Needs attention</h2>
              <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">Latest score at or below 2.5, or down 0.7 or more</p>
              {attention.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">Everyone is on track.</p>
              ) : (
                <ul className="space-y-2">
                  {attention.slice(0, 5).map(({ e, reason }) => (
                    <li key={e.id}>
                      <button onClick={() => setActiveId(e.id)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-slate-50 dark:hover:bg-white/5">
                        <Avatar user={e} size={36} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{e.name}</span>
                          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{reason}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Your team</h2>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-white/5" role="tablist">
                  {tabs.map((t) => (
                    <button key={t.id} role="tab" aria-selected={filter === t.id} onClick={() => setFilter(t.id)} className={`relative rounded-md px-3 py-1.5 text-sm font-semibold transition ${filter === t.id ? 'text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}>
                      {filter === t.id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-md bg-white shadow-sm dark:bg-white/10" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
                      <span className="relative">{t.label} <span className="text-slate-400">{t.n}</span></span>
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or role" aria-label="Search team" className="input !w-56 !py-2 !pl-9" />
                </div>
              </div>
            </div>

            {list.length === 0 ? (
              <div className="surface mt-5 flex flex-col items-center p-10 text-center">
                <SearchX className="mb-2 h-8 w-8 text-slate-400" />
                <p className="font-semibold text-slate-800 dark:text-slate-100">No one matches that</p>
                <p className="text-sm text-slate-500">Try a different name or switch the filter.</p>
              </div>
            ) : (
              <motion.div key={`${month}-${filter}`} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.035 } } }} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((e) => (
                  <EmployeeCard key={e.id} employee={e} reviews={byEmp[e.id]} current={currentOf(e.id)} onOpen={() => setActiveId(e.id)} />
                ))}
              </motion.div>
            )}
          </section>
        </>
      )}

      <AnimatePresence>
        {active && (
          <ReviewDrawer
            key={`${active.id}-${month}`}
            employee={active}
            month={month}
            existing={currentOf(active.id)}
            history={byEmp[active.id]}
            manager={user}
            onClose={closeDrawer}
            onSaved={onSaved}
          />
        )}
      </AnimatePresence>
    </AppShell>
  );
}