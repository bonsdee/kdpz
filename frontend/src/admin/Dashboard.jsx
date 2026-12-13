import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import useAsync from '../hooks/useAsync.js';
import Glows from '../components/Glows.jsx';
import ChangePill from '../components/ChangePill.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { ErrorNote, Loading } from '../components/Status.jsx';
import { dateTime, peso, shortDate, STATUS_LABELS } from '../format.js';

export default function Dashboard() {
  const { admin } = useAuth();
  const [days, setDays] = useState(7);
  const { data: d, loading, error, reload } = useAsync(() => admin.dashboard(days), [days]);
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);

  const apply = async (id) => {
    setBusyId(id);
    try {
      await admin.applySuggestedPrice(id);
      await reload();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const applyAll = async () => {
    setBusyId('all');
    try {
      const r = await admin.applyAllSuggestedPrices();
      setNotice(`Updated ${r.updated} prices.`);
      await reload();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="admin-hero">
        <Glows small />
        <div className="admin-hero-row">
          <div className="glass bubble greeting">
            <h1>{d ? `Gotcha — ${d.toPack} ${d.toPack === 1 ? 'order' : 'orders'} to pack.` : 'KDPZ Hub'}</h1>
            <p>
              {d ? (
                <>
                  {d.awaitingPayment} awaiting payment · {d.repriceCount} {d.repriceCount === 1 ? 'price' : 'prices'} off market
                </>
              ) : (
                'Loading your numbers…'
              )}
            </p>
          </div>
          <div className="btn-row">
            <label className="sr-only" htmlFor="range">Period</label>
            <select id="range" className="input glass" value={days} onChange={(e) => setDays(Number(e.target.value))}>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
            <Link to="/admin/products/new" className="btn btn-primary">+ Add product</Link>
          </div>
        </div>
      </div>

      <div className="admin-body">
        {loading && !d && <Loading />}
        <ErrorNote error={error} onRetry={reload} />
        {notice && <div className="state" role="status">{notice}</div>}
        {d && (
          <>
            <div className="kpi-grid">
              <Kpi label={`Revenue · ${days}D`} value={peso(d.revenue)}>
                <ChangePill pct={d.revenueChangePct} suffix=" vs previous" />
              </Kpi>
              <Kpi label={`Orders · ${days}D`} value={d.orders}>
                <span className="muted small">{d.ordersChange >= 0 ? '+' : ''}{d.ordersChange} vs previous</span>
              </Kpi>
              <Kpi label="Units sold" value={d.unitsSold}>
                <span className="muted small">Avg. order {peso(d.avgOrderValue)}</span>
              </Kpi>
              <Kpi label="Inventory value" value={peso(d.inventoryValue)}>
                <span className="muted small">Market {peso(d.inventoryMarketValue)}</span>
              </Kpi>
              <Kpi label="Gross margin" value={d.marginPct === null || d.marginPct === undefined ? '—' : `${d.marginPct}%`}>
                <span className="muted small">On items with a cost price</span>
              </Kpi>
            </div>

            <div className="two-col">
              <section className="panel grow">
                <div className="panel-head">
                  <h2>Revenue per day</h2>
                  <span className="muted small">Paid orders only</span>
                </div>
                <RevenueChart days={d.dailyRevenue} />
              </section>
              <section className="panel">
                <div className="panel-head"><h2>Running low</h2></div>
                {d.lowStock.length === 0 && <p className="muted small">Everything is well stocked.</p>}
                {d.lowStock.map((p) => (
                  <Link key={p.id} to={`/admin/products/${p.id}`} className="list-row">
                    <span>{p.name}</span>
                    <span className="warn-text">{p.stock} left</span>
                  </Link>
                ))}
              </section>
            </div>

            <section className="panel flush">
              <div className="panel-head padded">
                <h2>Reprice suggestions</h2>
                {d.repriceCount > 0 && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={applyAll} disabled={busyId !== null}>
                    {busyId === 'all' ? 'Applying…' : `Apply all ${d.repriceCount}`}
                  </button>
                )}
              </div>
              {d.repriceSuggestions.length === 0 ? (
                <p className="muted small padded">All prices are within range of the market.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Card</th><th className="r">Your price</th><th className="r">Market</th><th className="r">Suggested</th><th><span className="sr-only">Action</span></th></tr>
                    </thead>
                    <tbody>
                      {d.repriceSuggestions.map((s) => (
                        <tr key={s.productId}>
                          <td>
                            <div className="cell-product">
                              <ProductImage product={{ name: s.name, imageUrl: s.imageUrl }} className="mini" label="" />
                              <div><strong>{s.name}</strong><div className="muted small">{[s.setName, s.condition].filter(Boolean).join(' · ')}</div></div>
                            </div>
                          </td>
                          <td className="r num">{peso(s.price)}</td>
                          <td className="r num">{peso(s.marketPrice)}<div className={Number(s.diffPct) < 0 ? 'good-text small' : 'warn-text small'}>{Number(s.diffPct) < 0 ? `${Math.abs(s.diffPct)}% under` : `${s.diffPct}% over`}</div></td>
                          <td className="r num"><strong>{peso(s.suggestedPrice)}</strong></td>
                          <td className="r">
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => apply(s.productId)} disabled={busyId !== null}>
                              {busyId === s.productId ? '…' : 'Apply'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <div className="two-col">
              <section className="panel grow flush">
                <div className="panel-head padded"><h2>Recent orders</h2><Link to="/admin/orders" className="link">All orders →</Link></div>
                {d.recentOrders.length === 0 && <p className="muted small padded">No orders yet — they'll show up here as soon as customers check out.</p>}
                {d.recentOrders.length > 0 && (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th className="r">Total</th><th>Status</th></tr></thead>
                    <tbody>
                      {d.recentOrders.map((o) => (
                        <tr key={o.id}>
                          <td><strong>{o.orderNumber}</strong></td>
                          <td>{o.customerName}</td>
                          <td className="muted">{dateTime(o.createdAt)}</td>
                          <td className="r num">{peso(o.total)}</td>
                          <td><span className={`status status-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                )}
              </section>
              <section className="panel">
                <div className="panel-head"><h2>Top sellers</h2></div>
                {d.topSellers.length === 0 && <p className="muted small">No sales in this period yet.</p>}
                {d.topSellers.map((t) => (
                  <div key={t.productName} className="list-row">
                    <span>{t.productName}<span className="muted small"> · {t.units} sold</span></span>
                    <strong className="num">{peso(t.revenue)}</strong>
                  </div>
                ))}
              </section>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Kpi({ label, value, children }) {
  return (
    <div className="kpi">
      <span className="muted small">{label}</span>
      <strong className="num">{value}</strong>
      {children}
    </div>
  );
}

function RevenueChart({ days }) {
  const max = Math.max(1, ...days.map((x) => Number(x.revenue)));
  const best = days.reduce((a, b) => (Number(b.revenue) > Number(a.revenue) ? b : a), days[0]);
  const showEvery = days.length > 14 ? Math.ceil(days.length / 10) : 1;
  return (
    <div className="bars" role="img" aria-label={`Revenue per day. Best day ${shortDate(best.date)} with ${peso(best.revenue)}.`}>
      {days.map((x, i) => (
        <div key={x.date} className="bar-col" title={`${shortDate(x.date)} · ${peso(x.revenue)} · ${x.orders} orders`}>
          <div className={`bar ${x === best && Number(x.revenue) > 0 ? 'bar-best' : ''}`} style={{ height: `${(Number(x.revenue) / max) * 100}%` }} />
          <span className="bar-label">{i % showEvery === 0 ? shortDate(x.date) : ''}</span>
        </div>
      ))}
    </div>
  );
}
