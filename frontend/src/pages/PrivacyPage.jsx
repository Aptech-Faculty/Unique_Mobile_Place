import Breadcrumbs from '../components/common/Breadcrumbs';

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl py-8">
      <Breadcrumbs items={[{ label: 'Privacy policy' }]} />
      <h1 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">Privacy policy</h1>
      <p className="mt-2 text-xs text-muted">Last updated: December 2026</p>

      <div className="prose-store mt-6 space-y-6 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-display text-base font-semibold text-ink">What we collect</h2>
          <p className="mt-1.5">
            When you create an account we store your name, email address, phone number and a securely hashed password.
            When you place an order we store the delivery details you enter (name, phone, email, address, city, postal
            code and any instructions) together with the ordered items and totals. Newsletter subscriptions store only
            your email address.
          </p>
        </section>
        <section>
          <h2 className="font-display text-base font-semibold text-ink">How it is used</h2>
          <p className="mt-1.5">
            Your information is used to operate your account, process and deliver orders, provide order support and,
            if you subscribed, send occasional product updates. We do not sell your personal information.
          </p>
        </section>
        <section>
          <h2 className="font-display text-base font-semibold text-ink">Security</h2>
          <p className="mt-1.5">
            Passwords are hashed with bcrypt and never stored or displayed in plain text. Admin areas are restricted to
            authorised administrators only.
          </p>
        </section>
        <section>
          <h2 className="font-display text-base font-semibold text-ink">Your choices</h2>
          <p className="mt-1.5">
            You can update your profile details from your account page at any time. To request deletion of your account
            data, contact the store using the details on the contact page.
          </p>
        </section>
      </div>
    </div>
  );
}
