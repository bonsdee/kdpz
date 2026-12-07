import { imageSrc } from '../api.js';

/** Product photo, or a soft placeholder until you upload one. */
export default function ProductImage({ product, className = '', label = 'Photo coming soon' }) {
  const src = imageSrc(product?.imageUrl);
  if (src) {
    return <img className={`product-img ${className}`} src={src} alt={product.name} loading="lazy" />;
  }
  return (
    <div className={`product-img placeholder ${className}`} role="img" aria-label={`${product?.name || 'Product'} — no photo yet`}>
      <span>{label}</span>
    </div>
  );
}
