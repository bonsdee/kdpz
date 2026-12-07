import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { ErrorNote, Loading } from '../components/Status.jsx';
import { TYPE_LABELS } from '../format.js';

const BLANK = {
  name: '', type: 'SINGLE', setName: '', cardNumber: '', condition: 'Near Mint', description: '',
  price: '', costPrice: '', marketPrice: '', stock: 1, lowStockThreshold: 3, imageUrl: '', featured: false, active: true,
};

const CONDITIONS = ['Sealed', 'Near Mint', 'Lightly Played', 'Moderately Played', 'PSA 10', 'PSA 9', 'CGC 9.5', 'BGS 9.5'];

export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const { admin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(BLANK);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!editing) return;
    admin
      .product(id)
      .then((p) => {
        const clean = {};
        Object.keys(BLANK).forEach((k) => (clean[k] = p[k] ?? BLANK[k]));
        setForm(clean);
      })
      .catch(setError)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [k]: v };
      // Sensible default condition when switching type.
      if (k === 'type' && (v === 'PACK' || v === 'BUNDLE') && f.condition === 'Near Mint') next.condition = 'Sealed';
      if (k === 'type' && v === 'SINGLE' && f.condition === 'Sealed') next.condition = 'Near Mint';
      return next;
    });
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { url } = await admin.upload(file);
      setForm((f) => ({ ...f, imageUrl: url }));
    } catch (err) {
      setError(err);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const num = (v) => (v === '' || v === null ? null : Number(v));
    const body = {
      ...form,
      price: num(form.price),
      costPrice: num(form.costPrice),
      marketPrice: num(form.marketPrice),
      stock: num(form.stock),
      lowStockThreshold: num(form.lowStockThreshold),
    };
    try {
      if (editing) await admin.updateProduct(id, body);
      else await admin.createProduct(body);
      navigate('/admin/products');
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-body"><Loading /></div>;
  const fe = (k) => error?.fields?.[k];
  const isSingle = form.type === 'SINGLE';

  return (
    <div className="admin-body">
      <div className="section-head">
        <h1 className="page-title">{editing ? 'Edit product' : 'Add a product'}</h1>
        <Link to="/admin/products" className="link">← All products</Link>
      </div>
      <form className="product-form" onSubmit={submit} noValidate>
        <div className="form-card">
          <div className="segmented" role="group" aria-label="Product type">
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={form.type === value} onClick={() => set('type')({ target: { value } })}>
                {label}
              </button>
            ))}
          </div>
          <Field label={isSingle ? 'Card name' : 'Product name'} error={fe('name')}>
            <input className="input" value={form.name} onChange={set('name')} placeholder={isSingle ? 'Charizard ex — Special Illustration Rare' : 'Surging Sparks Booster Pack'} required />
          </Field>
          <div className="field-row">
            <Field label="Set">
              <input className="input" value={form.setName} onChange={set('setName')} placeholder="Obsidian Flames" />
            </Field>
            {isSingle && (
              <Field label="Card number">
                <input className="input" value={form.cardNumber} onChange={set('cardNumber')} placeholder="223" />
              </Field>
            )}
            <Field label="Condition">
              <input className="input" list="conditions" value={form.condition} onChange={set('condition')} />
              <datalist id="conditions">{CONDITIONS.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
          </div>
          <Field label="Description (optional)">
            <textarea className="input" rows="3" value={form.description} onChange={set('description')} placeholder="What's inside, centering notes, anything buyers should know" />
          </Field>
          <div className="field-row">
            <Field label="Price (₱)" error={fe('price')}>
              <input className="input" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required />
            </Field>
            <Field label="Market price (₱)" hint="Records today's price for top movers">
              <input className="input" type="number" min="0" step="0.01" value={form.marketPrice} onChange={set('marketPrice')} />
            </Field>
            <Field label="Your cost (₱)" hint="Private — used for margin">
              <input className="input" type="number" min="0" step="0.01" value={form.costPrice} onChange={set('costPrice')} />
            </Field>
          </div>
          <div className="field-row">
            <Field label="In stock" error={fe('stock')}>
              <input className="input" type="number" min="0" step="1" value={form.stock} onChange={set('stock')} required />
            </Field>
            <Field label="Warn me when stock is at">
              <input className="input" type="number" min="0" step="1" value={form.lowStockThreshold} onChange={set('lowStockThreshold')} />
            </Field>
          </div>
          <label className="check"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Feature on the home page</label>
          <label className="check"><input type="checkbox" checked={form.active} onChange={set('active')} /> Show in the shop</label>
        </div>

        <aside className="form-card">
          <h2 className="form-title">Photo</h2>
          <ProductImage product={{ name: form.name || 'New product', imageUrl: form.imageUrl }} className="detail-img" label="No photo yet" />
          <label className="btn btn-ghost btn-block upload-btn">
            {uploading ? 'Uploading…' : form.imageUrl ? 'Replace photo' : 'Upload photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} disabled={uploading} className="sr-only" />
          </label>
          {form.imageUrl && (
            <button type="button" className="link danger" onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))}>Remove photo</button>
          )}
          <p className="muted small">JPG, PNG or WEBP up to 5 MB. Shoot singles front-on on a plain background.</p>
          <ErrorNote error={error} />
          <button type="submit" className="btn btn-primary btn-block" disabled={saving || uploading}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add product'}
          </button>
        </aside>
      </form>
    </div>
  );
}

function Field({ label, hint, error, children }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}</span>
      {children}
      {hint && !error && <small className="muted">{hint}</small>}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
