import { useEffect, useRef, useState } from 'react';

export default function CrystalCursor() {
  const [enabled, setEnabled] = useState(false);
  const cursorRef = useRef(null);

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const root = document.documentElement;
    const updatePointerMode = () => {
      setEnabled(pointer.matches);
      root.classList.toggle('crystal-cursor-enabled', pointer.matches);
    };
    const move = (event) => {
      if (!pointer.matches) return;
      const cursor = cursorRef.current;
      if (!cursor) return;
      cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursor.style.setProperty('--cursor-y', `${event.clientY}px`);
      cursor.style.opacity = '1';
    };
    const hide = () => {
      const cursor = cursorRef.current;
      if (cursor) cursor.style.opacity = '0';
    };

    updatePointerMode();
    pointer.addEventListener('change', updatePointerMode);
    window.addEventListener('pointermove', move);
    window.addEventListener('blur', hide);
    window.addEventListener('pointerleave', hide);
    return () => {
      pointer.removeEventListener('change', updatePointerMode);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', hide);
      window.removeEventListener('pointerleave', hide);
      root.classList.remove('crystal-cursor-enabled');
    };
  }, []);

  if (!enabled) return null;

  return (
    <div ref={cursorRef} className="crystal-cursor" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M12 3.1 18 7.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 3.1 6 7.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m12 6.7 7.4 5.2c1.1.8 1.1 2.4 0 3.2l-1 .7-5.8-4.1v7.1c0 1.4-1.7 2.1-2.7 1.1l-.5-.5v-7.7l-5.8 4.1-1-.7c-1.1-.8-1.1-2.4 0-3.2L12 6.7Z" fill="currentColor" />
        <path d="m12 7.6 6.5 4.6" stroke="var(--cursor-glint)" strokeWidth=".8" strokeLinecap="round" className="crystal-cursor__glint" />
      </svg>
    </div>
  );
}
