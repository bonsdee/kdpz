import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { ErrorNote } from '../components/Status.jsx';
import { peso } from '../format.js';
import { PAYMENT_METHODS } from '../config.js';

const EMPTY = { customerName: '', email: '', phone: '', shippingAddress: '', paymentMethod: PAYMENT_METHODS[0], notes: '' };

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (items.length === 0 && !busy) return <Navigate to="/cart" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const fieldError = (k) => error?.fields?.[k];

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const order = await api.checkout({ ...form, items: items.map((i) => ({ productId: i.id, quantity: i.qty })) });
      clear();
      navigate(`/order/${order.orderNumber}`, { state: { order }, replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="container section">
      <h1 className="page-title">Checkout</h1>
      <form className="cart-layout" onSubmit={submit} noValidate>
        <div className="form-card">
          <h2 className="form-title">Your details</h2>
          <Field label="Full name" error={fieldError('customerName')}>
            <input className="input" value={form.customerName} onChange={set('customerName')} autoComplete="name" required />
          </Field>
          <div className="field-row">
            <Field label="Email" error={fieldError('email')}>
              <input className="input" type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
            </Field>
            <Field label="Mobile number" error={fieldError('phone')}>
              <input className="input" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="09XX XXX XXXX" />
            </Field>
          </div>
          <Field label="Shipping address" error={fieldError('shippingAddress')}>
            <textarea className="input" rows="3" value={form.shippingAddress} onChange={set('shippingAddress')} autoComplete="street-address" required />
          </Field>
          <Field label="Payment method">
            <select className="input" value={form.paymentMethod} onChange={set('paymentMethod')}>
              {PAYMENT_METHODS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <Field label="Notes (optional)">
            <textarea className="input" rows="2" value={form.notes} onChange={set('notes')} placeholder="Anything we should know?" />
          </Field>
        </div>

        <aside className="summary">
          <h2 className="form-title">Order summary</h2>
          {items.map((i) => (
            <div key={i.id} className="summary-row small">
              <span>{i.qty} × {i.name}</span>
              <span className="num">{peso(i.qty * i.price)}</span>
            </div>
          ))}
          <div className="summary-row total"><span>Subtotal</span><strong className="num">{peso(subtotal)}</strong></div>
          <p className="muted small">Shipping, if any, is shown on your confirmation. You'll pay after placing the order.</p>
          <ErrorNote error={error} />
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Placing order…' : 'Place order'}
          </button>
          <Link to="/cart" className="link center-block">Back to cart</Link>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
