export function Gem({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <polygon points="32,4 58,24 32,60 6,24" fill="#5640e6" />
      <polygon points="32,4 58,24 32,24" fill="#877aff" />
      <polygon points="32,4 6,24 32,24" fill="#aaa2ff" />
      <polygon points="6,24 32,60 32,24" fill="#382a9c" />
      <polygon points="58,24 32,60 32,24" fill="#4631c4" />
    </svg>
  );
}

export default function Logo({ size = 30, light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <Gem size={size} />
      <span className={`font-display text-lg font-bold ${light ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
        Crystal People
      </span>
    </div>
  );
}
