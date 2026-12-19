import { motion } from 'framer-motion';
import AnimatedNumber from './AnimatedNumber.jsx';

export default function StatCard({ icon: Icon, label, value, decimals = 0, suffix = '', note, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
    teal: 'bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  };
  return (
    <div className="surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
        {typeof value === 'number' ? <AnimatedNumber value={value} decimals={decimals} /> : value}
        {suffix && <span className="ml-1 text-lg font-semibold text-slate-400">{suffix}</span>}
      </p>
      {note && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {note}
        </motion.p>
      )}
    </div>
  );
}
