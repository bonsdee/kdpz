import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import useAsync from '../hooks/useAsync.js';
import ProductCard from '../components/ProductCard.jsx';
import { Empty, ErrorNote, Loading } from '../components/Status.jsx';

const TYPES = [
  ['', 'All'],
  ['SINGLE', 'Singles'],
  ['PACK', 'Sealed'],
  ['BUNDLE', 'Bundles'],
  ['ACCESSORY', 'Accessories'],
];

const SORTS = [
  ['newest', 'Newest'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['name', 'Name'],
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || '';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'newest';
  const [text, setText] = useState(q);

  useEffect(() => {
    setText(q);
  }, [q]);

  // Search as you type, with a short pause.
  useEffect(() => {
    const t = setTimeout(() => {
      if (text !== q) update({ q: text });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const { data, loading, error, reload } = useAsync(() => api.products({ type, q, sort }), [type, q, sort]);

  function update(changes) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  }

  const title = TYPES.find(([v]) => v === type)?.[1] || 'All';

  return (
    <div className="container section">
      <div className="section-head">
        <h1 className="page-title">{type ? title : 'All products'}</h1>
        {data && <span className="muted">{data.length} items</span>}
      </div>

      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Product type">
          {TYPES.map(([value, label]) => (
            <button key={label} type="button" aria-pressed={type === value} onClick={() => update({ type: value })}>
              {label}
            </button>
          ))}
        </div>
        <div className="toolbar-right">
          <label className="sr-only" htmlFor="shop-q">Search</label>
          <input id="shop-q" className="input" placeholder="Search name, set or number" value={text} onChange={(e) => setText(e.target.value)} />
          <label className="sr-only" htmlFor="shop-sort">Sort</label>
          <select id="shop-sort" className="input" value={sort} onChange={(e) => update({ sort: e.target.value })}>
            {SORTS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && !data && <Loading />}
      <ErrorNote error={error} onRetry={reload} />
      {data && data.length === 0 && <Empty>No products match “{q || title}”.</Empty>}
      <div className="product-grid">
        {(data || []).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
