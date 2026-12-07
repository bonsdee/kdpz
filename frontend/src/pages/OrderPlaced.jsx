import { Link, useLocation, useParams } from 'react-router-dom';
import Glows from '../components/Glows.jsx';
import { peso } from '../format.js';
import { PAYMENT_INSTRUCTIONS } from '../config.js';

export default function OrderPlaced() {
  const { number } = useParams();
  const order = useLocation().state?.order;

  return (
    <section className="hero hero-short">
      <Glows small />
      <div className="container narrow confirm">
        <div className="glass bubble bubble-lg">
          <span className="chip-red">Gotcha!</span>
          <h1>Order placed.</h1>
          <p className="lead">
            Your order number is <strong>{number}</strong>. We've saved it — keep it handy to track your order.
          </p>
        </div>

        {order && (
          <div className="form-card">
            {order.items.map((i) => (
              <div key={i.productId} className="summary-row small">
                <span>{i.quantity} × {i.productName}</span>
                <span className="num">{peso(i.lineTotal)}</span>
              </div>
            ))}
            {Number(order.shippingFee) > 0 && (
              <div className="summary-row small"><span>Shipping</span><span className="num">{peso(order.shippingFee)}</span></div>
            )}
            <div className="summary-row total"><span>Total</span><strong className="num">{peso(order.total)}</strong></div>
            <p className="muted small">Payment method: {order.paymentMethod}</p>
          </div>
        )}

        <div className="form-card">
          <h2 className="form-title">Next step: payment</h2>
          <p>{PAYMENT_INSTRUCTIONS}</p>
        </div>

        <div className="btn-row">
          <Link to="/track" className="btn btn-dark">Track this order</Link>
          <Link to="/shop" className="btn glass">Keep shopping</Link>
        </div>
      </div>
    </section>
  );
}
