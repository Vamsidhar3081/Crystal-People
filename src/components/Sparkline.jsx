import { motion } from 'framer-motion';

export default function Sparkline({ values, width = 84, height = 28, color = '#6a58f5' }) {
  if (!values || values.length < 2) return <div style={{ width, height }} />;
  const min = 1;
  const max = 5;
  const step = width / (values.length - 1);
  const pts = values.map((v, i) => [i * step, height - 3 - ((v - min) / (max - min)) * (height - 6)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Score trend">
      <motion.path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      <circle cx={lx} cy={ly} r="3" fill={color} />
    </svg>
  );
}
