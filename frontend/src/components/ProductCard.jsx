import { Link } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import { peso, productMeta, vsMarketLabel } from '../format.js';

export default function ProductCard({ product }) {
  const vs = vsMarketLabel(product);
  return (
    <Link to={`/product/${product.id}`} className="product-card">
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
