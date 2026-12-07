import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { Empty } from '../components/Status.jsx';
import { peso } from '../format.js';

export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="container narrow section">
        <h1 className="page-title">Your cart</h1>
        <Empty>
          Your cart is empty. <Link to="/shop" className="link">Browse the shop →</Link>
        </Empty>
      </div>
    );
  }

  return (
    <div className="container section">
      <h1 className="page-title">Your cart</h1>
      <div className="cart-layout">
        <ul className="cart-lines">
          {items.map((i) => (
            <li key={i.id} className="cart-line">
              <ProductImage product={i} className="thumb" label="" />
              <div className="cart-line-text">
                <Link to={`/product/${i.id}`} className="name">{i.name}</Link>
                <span className="muted small">{peso(i.price)} each</span>
              </div>
              <div className="stepper">
                <button type="button" aria-label={`Fewer ${i.name}`} onClick={() => setQty(i.id, i.qty - 1)}>−</button>
                <span>{i.qty}</span>
                <button type="button" aria-label={`More ${i.name}`} onClick={() => setQty(i.id, i.qty + 1)} disabled={i.qty >= i.stock}>+</button>
              </div>
              <strong className="num line-total">{peso(i.qty * i.price)}</strong>
              <button type="button" className="link danger" onClick={() => remove(i.id)}>Remove</button>
            </li>
          ))}
        </ul>
        <aside className="summary">
          <div className="summary-row"><span>Subtotal</span><strong className="num">{peso(subtotal)}</strong></div>
          <p className="muted small">Shipping is added at checkout.</p>
          <Link to="/checkout" className="btn btn-primary btn-block">Check out</Link>
          <Link to="/shop" className="link center-block">Keep shopping</Link>
        </aside>
      </div>
    </div>
  );
}
