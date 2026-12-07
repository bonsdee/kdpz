const pesoFormat = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const peso = (n) => (n === null || n === undefined ? '—' : pesoFormat.format(Number(n)));

/** "▲ 8.4%" / "▼ 4.1%" — arrows so the direction never relies on color alone. */
export function changeLabel(pct) {
  if (pct === null || pct === undefined) return '—';
  const n = Number(pct);
  return `${n >= 0 ? '▲' : '▼'} ${Math.abs(n).toFixed(1)}%`;
}

export const TYPE_LABELS = {
  PACK: 'Sealed',
  SINGLE: 'Single',
  BUNDLE: 'Bundle',
  ACCESSORY: 'Accessory',
};

export const STATUS_LABELS = {
  PENDING_PAYMENT: 'Awaiting payment',
  PAID: 'Paid',
  PACKING: 'Packing',
  SHIPPED: 'Shipped',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

/** "₱200 under market", "At market", "₱150 over market" */
export function vsMarketLabel(product) {
  if (product.priceVsMarket === null || product.priceVsMarket === undefined) return null;
  const diff = Number(product.priceVsMarket);
  if (Math.abs(diff) < 1) return { text: 'At market', tone: 'neutral' };
  return diff < 0
    ? { text: `${peso(-diff)} under market`, tone: 'good' }
    : { text: `${peso(diff)} over market`, tone: 'warn' };
}

export function shortDate(iso) {
  return new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
}

export function dateTime(iso) {
  return new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function productMeta(p) {
  return [TYPE_LABELS[p.type], p.setName, p.cardNumber && `#${p.cardNumber}`, p.condition].filter(Boolean).join(' · ');
}
