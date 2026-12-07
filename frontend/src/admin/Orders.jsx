import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import useAsync from '../hooks/useAsync.js';
import { Empty, ErrorNote, Loading } from '../components/Status.jsx';
import { dateTime, peso, STATUS_LABELS } from '../format.js';

const FILTERS = ['', 'PENDING_PAYMENT', 'PAID', 'PACKING', 'SHIPPED', 'COMPLETED', 'CANCELLED'];

export default function Orders() {
  const { admin } = useAuth();
  const [status, setStatus] = useState('');
  const { data, loading, error, reload, setData } = useAsync(() => admin.orders(status || undefined), [status]);
  const [open, setOpen] = useState(null);

  const replace = (o) => setData(data.map((x) => (x.id === o.id ? o : x)));

  return (
    <div className="admin-body">
      <div className="section-head">
        <h1 className="page-title">Orders</h1>
        {data && <span className="muted">{data.length} orders</span>}
      </div>
      <div className="toolbar">
        <div className="segmented wrap" role="group" aria-label="Filter by status">
          {FILTERS.map((s) => (
            <button key={s || 'all'} type="button" aria-pressed={status === s} onClick={() => setStatus(s)}>
              {s ? STATUS_LABELS[s] : 'All'}
            </button>
          ))}
        </div>
      </div>
      {loading && !data && <Loading />}
      <ErrorNote error={error} onRetry={reload} />
      {data && data.length === 0 && <Empty>No orders here yet.</Empty>}
      <div className="order-list">
        {(data || []).map((o) => (
          <OrderRow key={o.id} order={o} open={open === o.id} onToggle={() => setOpen(open === o.id ? null : o.id)} onSaved={replace} admin={admin} />
        ))}
      </div>
    </div>
  );
}

function OrderRow({ order: o, open, onToggle, onSaved, admin }) {
  const [next, setNext] = useState(o.status);
  const [tracking, setTracking] = useState(o.trackingNumber || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const save = async () => {
    if (next === 'CANCELLED' && o.status !== 'CANCELLED' && !window.confirm('Cancel this order? Its items go back into stock.')) return;
    setBusy(true);
    setError(null);
    try {
      onSaved(await admin.updateOrderStatus(o.id, next, tracking));
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`order-row ${open ? 'open' : ''}`}>
      <button type="button" className="order-summary" onClick={onToggle} aria-expanded={open}>
        <strong>{o.orderNumber}</strong>
        <span>{o.customerName}</span>
        <span className="muted">{dateTime(o.createdAt)}</span>
        <span className="muted">{o.unitCount} items</span>
        <strong className="num">{peso(o.total)}</strong>
        <span className={`status status-${o.status}`}>{STATUS_LABELS[o.status]}</span>
      </button>
      {open && (
        <div className="order-detail">
          <div>
            <h3>Items</h3>
            {o.items.map((i) => (
              <div key={i.productId} className="summary-row small">
                <span>{i.quantity} × {i.productName}</span>
                <span className="num">{peso(i.lineTotal)}</span>
              </div>
            ))}
            {Number(o.shippingFee) > 0 && <div className="summary-row small"><span>Shipping</span><span className="num">{peso(o.shippingFee)}</span></div>}
            <div className="summary-row total"><span>Total</span><strong className="num">{peso(o.total)}</strong></div>
          </div>
          <div>
            <h3>Customer</h3>
            <p className="small">
              {o.customerName}<br />
              <a className="link" href={`mailto:${o.email}`}>{o.email}</a><br />
              {o.phone && <>{o.phone}<br /></>}
              {o.shippingAddress}
            </p>
            <p className="small muted">Payment: {o.paymentMethod || '—'}</p>
            {o.notes && <p className="small">Note: {o.notes}</p>}
          </div>
          <div>
            <h3>Update</h3>
            <label className="field">
              <span>Status</span>
              <select className="input" value={next} onChange={(e) => setNext(e.target.value)} disabled={o.status === 'CANCELLED'}>
                {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Courier tracking number</span>
              <input className="input" value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Optional" />
            </label>
            <ErrorNote error={error} />
            <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={busy || o.status === 'CANCELLED'}>
              {busy ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
