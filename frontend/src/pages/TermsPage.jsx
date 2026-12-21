import Breadcrumbs from '../components/common/Breadcrumbs';

export default function TermsPage() {
  return (
    <div className="container-page max-w-3xl py-8">
      <Breadcrumbs items={[{ label: 'Terms & conditions' }]} />
      <h1 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">Terms &amp; conditions</h1>
      <p className="mt-2 text-xs text-muted">Last updated: December 2026</p>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-display text-base font-semibold text-ink">Orders</h2>
          <p className="mt-1.5">
            All orders are subject to product availability and confirmation by the store. Prices, stock and delivery
            charges are validated on the server when an order is placed. An order confirmation does not guarantee
            dispatch until the store confirms it.
          </p>
        </section>
        <section>
          <h2 className="font-display text-base font-semibold text-ink">Pricing</h2>
          <p className="mt-1.5">
            Prices are shown in Pakistani Rupees (PKR) unless stated otherwise. Where a listing is marked provisional,
            the final price may be confirmed by the store before dispatch.
          </p>
        </section>
        <section>
          <h2 className="font-display text-base font-semibold text-ink">Payment</h2>
          <p className="mt-1.5">
            Cash on Delivery is the currently supported payment method. Online payment methods (JazzCash, EasyPaisa,
            bank transfer, card) are displayed only once a payment provider is integrated and enabled by the store.
          </p>
        </section>
        <section>
          <h2 className="font-display text-base font-semibold text-ink">Products and warranty</h2>
          <p className="mt-1.5">
            Product descriptions are based on the packaging and information supplied by the manufacturer. Warranty
            claims are handled according to the manufacturer's or brand's warranty policy. Contact the store for
            assistance with any claim.
          </p>
        </section>
        <section>
          <h2 className="font-display text-base font-semibold text-ink">Reviews</h2>
          <p className="mt-1.5">
            Customer reviews are moderated. Reviews that are abusive, irrelevant or misleading may be hidden or
            removed. A "verified purchase" badge is shown only when the reviewer has an order for that product.
          </p>
        </section>
        <section>
          <h2 className="font-display text-base font-semibold text-ink">Contact</h2>
          <p className="mt-1.5">
            For any question about these terms, reach the store through the contact page.
          </p>
        </section>
      </div>
    </div>
  );
}
