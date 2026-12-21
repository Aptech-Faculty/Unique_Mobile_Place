import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeading({ eyebrow, title, description, action, actionLabel = 'View all', light = false }) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary-dark">{eyebrow}</p>}
        <h2 className={`section-title ${light ? 'text-white' : ''}`}>{title}</h2>
        {description && <p className={`mt-2 max-w-2xl text-sm ${light ? 'text-white/70' : 'text-muted'}`}>{description}</p>}
      </div>
      {action && (
        <Link to={action} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-primary-dark">
          {actionLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
