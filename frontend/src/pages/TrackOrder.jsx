import { useState } from 'react';
import { api } from '../api.js';
import { ErrorNote } from '../components/Status.jsx';
import { dateTime, peso, STATUS_LABELS } from '../format.js';

const FLOW = ['PENDING_PAYMENT', 'PAID', 'PACKING', 'SHIPPED', 'COMPLETED'];

export default function TrackOrder() {
  const [number, setNumber] = useState('');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setOrder(await api.track(number, email));
    } catch (err) {
      setOrder(null);
      setError(err.status === 404 ? new Error("We couldn't find an order with that number and email.") : err);
    } finally {
      setBusy(false);
    }
  };

  const step = order ? FLOW.indexOf(order.status) : -1;

  return (
    <div className="container narrow section">
      <h1 className="page-title">Track your order</h1>
      <form className="form-card" onSubmit={submit}>
        <div className="field-row">
          <label className="field">
            <span>Order number</span>
            <input className="input" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="KDPZ-261208-AB12" required />
          </label>
          <label className="field">
            <span>Email used at checkout</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
        </div>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Looking…' : 'Find my order'}</button>
        <ErrorNote error={error} />
      </form>

      {order && (
        <div className="form-card">
          <div className="summary-row">
            <strong>{order.orderNumber}</strong>
            <span className="muted small">{dateTime(order.createdAt)}</span>
          </div>
          {order.status === 'CANCELLED' ? (
            <p className="stock-out">This order was cancelled.</p>
          ) : (
            <ol className="progress">
              {FLOW.map((s, i) => (
                <li key={s} className={i <= step ? 'done' : ''}>{STATUS_LABELS[s]}</li>
              ))}
            </ol>
          )}
          {order.trackingNumber && <p>Courier tracking number: <strong>{order.trackingNumber}</strong></p>}
          <div className="summary-row total"><span>Total</span><strong className="num">{peso(order.total)}</strong></div>
        </div>
      )}
    </div>
  );
}
