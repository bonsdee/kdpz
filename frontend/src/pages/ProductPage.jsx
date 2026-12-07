import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import useAsync from '../hooks/useAsync.js';
import { useCart } from '../context/CartContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { ErrorNote, Loading } from '../components/Status.jsx';
import { peso, productMeta, vsMarketLabel } from '../format.js';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add, items } = useCart();
  const { data: p, loading, error, reload } = useAsync(() => api.product(id), [id]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (loading && !p) return <div className="container section"><Loading /></div>;
  if (error) return <div className="container section"><ErrorNote error={error} onRetry={reload} /></div>;
  if (!p) return null;

  const inCart = items.find((i) => i.id === p.id)?.qty || 0;
  const canAdd = Math.max(0, p.stock - inCart);
  const vs = vsMarketLabel(p);

  const addToCart = () => {
    add(p, qty);
    setAdded(true);
  };

  return (
    <div className="container section">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/shop">Shop</Link> / <Link to={`/shop?type=${p.type}`}>{productMeta({ type: p.type })}</Link>
      </nav>
      <div className="product-detail">
        <ProductImage product={p} className="detail-img" />
        <div className="detail-info">
          <span className="muted">{productMeta(p)}</span>
          <h1>{p.name}</h1>
          <div className="price-big">
            <strong className="num">{peso(p.price)}</strong>
            {vs && <span className={`pill pill-${vs.tone}`}>{vs.text}</span>}
          </div>
          {p.marketPrice && <p className="muted small">Market price: {peso(p.marketPrice)}</p>}
          <p className={p.inStock ? (p.lowStock ? 'stock-low' : 'stock-ok') : 'stock-out'}>
            {p.inStock ? (p.lowStock ? `Only ${p.stock} left` : 'In stock') : 'Sold out'}
          </p>

          {p.inStock && (
            <div className="buy-row">
              <div className="stepper">
                <button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span aria-live="polite">{qty}</span>
                <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(Math.max(1, canAdd), q + 1))}>+</button>
              </div>
              <button type="button" className="btn btn-primary" disabled={canAdd === 0} onClick={addToCart}>
                {canAdd === 0 ? 'All in your cart' : 'Add to cart'}
              </button>
            </div>
          )}
          {added && (
            <div className="added-note" role="status">
              Added to your cart. <button type="button" className="link" onClick={() => navigate('/cart')}>View cart →</button>
            </div>
          )}

          {p.description && <p className="description">{p.description}</p>}
          <ul className="assurances">
            <li>Photographed and checked before listing</li>
            <li>Shipped in a sleeve and top loader</li>
            <li>Ships nationwide</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
