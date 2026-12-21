import { Link } from 'react-router-dom';
import Logo from '../common/Logo';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="container-page grid gap-10 py-10 lg:grid-cols-2 lg:items-center lg:py-16">
      <div className="relative hidden overflow-hidden rounded-[2rem] bg-ink p-10 text-white lg:block">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/30 blur-3xl" aria-hidden="true" />
        <Logo light />
        <h2 className="mt-10 max-w-sm font-display text-3xl font-semibold leading-tight">
          Smartphones, accessories, and everything your device needs.
        </h2>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
          Shop from brands like Samsung, Apple, Xiaomi, realme, nubia, itel, SOVO and ZICTRO with Cash on Delivery.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-3">
          <img src="/images/products/samsung-galaxy-a07-2.jpeg" alt="" className="aspect-square rounded-2xl object-contain bg-white/5 p-4" />
          <img src="/images/products/sovo-gamo-sbt-922-1.jpeg" alt="" className="aspect-square rounded-2xl object-contain bg-white/5 p-4" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 lg:hidden">
          <Logo />
        </div>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
        <div className="mt-7">{children}</div>
        {footer && <div className="mt-6 text-sm text-muted">{footer}</div>}
      </div>
    </div>
  );
}

export function AuthFooterLink({ text, linkText, to }) {
  return (
    <span>
      {text}{' '}
      <Link to={to} className="font-semibold text-ink hover:text-primary-dark">{linkText}</Link>
    </span>
  );
}
