import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

export default function AnimatedNumber({ value, decimals = 1, duration = 1.1, className = '' }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) { setShown(value); return undefined; }
    const controls = animate(0, value, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setShown });
    return () => controls.stop();
  }, [value, duration, reduce]);

  return <span className={`tabular-nums ${className}`}>{Number(shown).toFixed(decimals)}</span>;
}
