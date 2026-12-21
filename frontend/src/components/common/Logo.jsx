import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';
import { resolveImage } from '../../utils/images';

export default function Logo({ compact = false, light = false }) {
  const { settings } = useSettings();
  const storeName = (settings?.storeName || 'UNIQUE MOBILE PLACE').trim();
  const words = storeName.split(/\s+/);
  const firstLine = words[0] || 'UNIQUE';
  const secondLine = words.slice(1).join(' ') || 'MOBILE PLACE';
  const logoImage = settings?.storeLogo;

  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${storeName} - Home`}>
      {logoImage ? (
        <img src={resolveImage(logoImage)} alt="" className="h-9 w-9 shrink-0 rounded-xl object-contain" />
      ) : (
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary font-display text-sm font-bold text-ink">
          {firstLine.slice(0, 1)}
        </span>
      )}
      {!compact && (
        <span className="leading-tight">
          <span className={`block font-display text-[15px] font-semibold tracking-wide ${light ? 'text-white' : 'text-ink'}`}>
            {firstLine}
          </span>
          <span className={`block text-[10px] font-medium tracking-[0.22em] ${light ? 'text-white/70' : 'text-muted'}`}>
            {secondLine}
          </span>
        </span>
      )}
    </Link>
  );
}
