import { Link } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import useTilt from '../hooks/useTilt.js';
import { peso, productMeta, vsMarketLabel } from '../format.js';

export default function ProductCard({ product, style }) {
  const vs = vsMarketLabel(product);
  const tiltRef = useTilt(7);
  return (
    <Link ref={tiltRef} to={`/product/${product.id}`} className="product-card tilt" style={style}>
      <ProductImage product={product} />
      <span className="meta">{productMeta(product)}</span>
      <span className="name">{product.name}</span>
      <div className="price-row">
        <strong>{peso(product.price)}</strong>
        {!product.inStock ? (
          <span className="pill pill-muted">Sold out</span>
        ) : vs ? (
          <span className={`pill pill-${vs.tone}`}>{vs.text}</span>
        ) : product.lowStock ? (
          <span className="pill pill-warn">Only {product.stock} left</span>
        ) : null}
      </div>
    </Link>
  );
}
