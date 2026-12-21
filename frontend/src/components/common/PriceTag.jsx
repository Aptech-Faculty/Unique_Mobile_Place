import { formatPrice, discountPercent } from '../../utils/format';

export default function PriceTag({ price, discountPrice, currency = 'PKR', size = 'md' }) {
  const hasDiscount = discountPrice !== null && discountPrice !== undefined && discountPrice < price;
  const finalPrice = hasDiscount ? discountPrice : price;
  const percent = discountPercent(price, discountPrice);
  const main = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <span className="flex flex-wrap items-baseline gap-2">
      <span className={`font-display font-semibold text-ink ${main}`}>{formatPrice(finalPrice, currency)}</span>
      {hasDiscount && (
        <>
          <span className="text-sm text-muted line-through">{formatPrice(price, currency)}</span>
          <span className="rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-bold text-primary-dark">-{percent}%</span>
        </>
      )}
    </span>
  );
}
