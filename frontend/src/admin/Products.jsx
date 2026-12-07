import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import useAsync from '../hooks/useAsync.js';
import ProductImage from '../components/ProductImage.jsx';
import { Empty, ErrorNote, Loading } from '../components/Status.jsx';
import { peso, productMeta, TYPE_LABELS } from '../format.js';

export default function Products() {
  const { admin } = useAuth();
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const { data, loading, error, reload, setData } = useAsync(() => admin.products({ type, q, sort: 'newest' }), [type, q]);
  const [notice, setNotice] = useState(null);

  const replace = (updated) => setData(data.map((p) => (p.id === updated.id ? updated : p)));

  const stock = async (p, delta) => {
    try {
      replace(await admin.adjustStock(p.id, delta));
    } catch (e) {
      setNotice(e.message);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.name}”? If it has orders it will be hidden from the shop instead.`)) return;
    try {
      const r = await admin.deleteProduct(p.id);
      setNotice(r.archived ? `“${p.name}” has past orders, so it was hidden from the shop instead of deleted.` : `Deleted “${p.name}”.`);
      reload();
    } catch (e) {
      setNotice(e.message);
    }
  };

  return (
    <div className="admin-body">
      <div className="section-head">
        <h1 className="page-title">Products</h1>
        <Link to="/admin/products/new" className="btn btn-primary">+ Add product</Link>
      </div>
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Type">
          {['', 'PACK', 'SINGLE', 'BUNDLE', 'ACCESSORY'].map((t) => (
            <button key={t || 'all'} type="button" aria-pressed={type === t} onClick={() => setType(t)}>
              {t ? TYPE_LABELS[t] : 'All'}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="pq">Search products</label>
        <input id="pq" className="input" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {notice && <div className="state" role="status">{notice}</div>}
      {loading && !data && <Loading />}
      <ErrorNote error={error} onRetry={reload} />
      {data && data.length === 0 && <Empty>No products yet. <Link to="/admin/products/new" className="link">Add your first one →</Link></Empty>}
      {data && data.length > 0 && (
        <div className="panel flush">
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Product</th><th className="r">Price</th><th className="r">Market</th><th className="r">Cost</th><th>Stock</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {data.map((p) => (
                  <tr key={p.id} className={p.active ? '' : 'row-muted'}>
                    <td>
                      <div className="cell-product">
                        <ProductImage product={p} className="mini" label="" />
                        <div>
                          <Link to={`/admin/products/${p.id}`}><strong>{p.name}</strong></Link>
                          <div className="muted small">{productMeta(p)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="r num">{peso(p.price)}</td>
                    <td className="r num">{p.marketPrice ? peso(p.marketPrice) : '—'}</td>
                    <td className="r num muted">{p.costPrice ? peso(p.costPrice) : '—'}</td>
                    <td>
                      <div className="stepper small-stepper">
                        <button type="button" aria-label={`Remove one ${p.name}`} onClick={() => stock(p, -1)} disabled={p.stock === 0}>−</button>
                        <span className={p.lowStock ? 'warn-text' : ''}>{p.stock}</span>
                        <button type="button" aria-label={`Add one ${p.name}`} onClick={() => stock(p, 1)}>+</button>
                      </div>
                    </td>
                    <td>
                      {!p.active ? <span className="status status-CANCELLED">Hidden</span> : p.featured ? <span className="status status-PAID">Featured</span> : <span className="status status-COMPLETED">Live</span>}
                    </td>
                    <td className="r nowrap">
                      <Link to={`/admin/products/${p.id}`} className="link">Edit</Link>
                      <button type="button" className="link danger" onClick={() => remove(p)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
