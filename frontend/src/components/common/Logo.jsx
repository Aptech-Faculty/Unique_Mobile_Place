import { Link } from 'react-router-dom';

export default function Logo({ compact = false, light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="UNIQUE MOBILE PLACE - Home">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary font-display text-sm font-bold text-ink">
        U
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className={`block font-display text-[15px] font-semibold tracking-wide ${light ? 'text-white' : 'text-ink'}`}>
            UNIQUE
          </span>
          <span className={`block text-[10px] font-medium tracking-[0.22em] ${light ? 'text-white/70' : 'text-muted'}`}>
            MOBILE PLACE
          </span>
        </span>
      )}
    </Link>
  );
}
