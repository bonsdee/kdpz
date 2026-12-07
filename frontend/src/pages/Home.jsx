import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import useAsync from '../hooks/useAsync.js';
import Glows from '../components/Glows.jsx';
import Sparkline from '../components/Sparkline.jsx';
import ChangePill from '../components/ChangePill.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { ErrorNote, Loading } from '../components/Status.jsx';
import { peso } from '../format.js';
import { FAQ, SHOP, WEEKLY_BRIEF } from '../config.js';

const RANGES = ['1D', '7D', '30D'];

export default function Home() {
  const [range, setRange] = useState('7D');
  const indexes = useAsync(() => api.indexes(), []);
  const movers = useAsync(() => api.movers(range, 6), [range]);
  const products = useAsync(() => api.products({ sort: 'newest' }), []);

  const all = products.data || [];
  const counts = {
    SINGLE: all.filter((p) => p.type === 'SINGLE').length,
    PACK: all.filter((p) => p.type === 'PACK').length,
    BUNDLE: all.filter((p) => p.type === 'BUNDLE').length,
  };
  const fresh = [...all.filter((p) => p.featured && p.inStock), ...all.filter((p) => !p.featured && p.inStock)].slice(0, 4);

  return (
    <>
      {/* Hero: frosted-glass speech bubbles over soft brand-colored glows */}
      <section className="hero">
        <Glows />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="glass bubble bubble-lg">
              <span className="chip-red">Gotcha! New stock every Friday</span>
              <h1>
                Pokémon cards,
                <br />
                priced fair in pesos.
              </h1>
            </div>
            <p className="lead">Singles, sealed packs and bundles — every card photographed, every price checked against the market.</p>
            <div className="btn-row">
              <Link to="/shop?type=SINGLE" className="btn btn-primary">Shop singles</Link>
              <Link to="/shop?type=PACK" className="btn glass">Shop sealed</Link>
            </div>
            <div className="trust-row">
              <span><strong className="stars">★★★★★</strong> {SHOP.rating} on Facebook</span>
              <span>{SHOP.ordersShipped} orders shipped</span>
              <span>Ships nationwide</span>
            </div>
          </div>

          <div className="hero-side">
            <div className="glass bubble bubble-right brief">
              <div className="brief-top">
                <span>KDPZ Weekly Brief · {WEEKLY_BRIEF.date}</span>
                <span>{WEEKLY_BRIEF.readTime}</span>
              </div>
              <p className="brief-title">{WEEKLY_BRIEF.title}</p>
              <div className="tag-row">
                {WEEKLY_BRIEF.tags.map((t) => (
                  <span key={t} className="tag">{t}</span>
                ))}
              </div>
            </div>
            <div className="index-grid">
              {indexes.loading && !indexes.data && <Loading />}
              {(indexes.data || []).map((x) => (
                <div key={x.key} className="glass index-card">
                  <span className="muted small">{x.name}</span>
                  <strong className="num">{peso(x.value)}</strong>
                  <ChangePill pct={x.changePct} suffix={` · ${x.days}D`} />
                  <Sparkline values={x.series} up={Number(x.changePct) >= 0} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="movers" className="container section">
        <div className="section-head">
          <h2>Top movers</h2>
          <div className="segmented" role="group" aria-label="Time range">
            {RANGES.map((r) => (
              <button key={r} type="button" aria-pressed={r === range} onClick={() => setRange(r)}>
                {r}
              </button>
            ))}
          </div>
        </div>
        <ErrorNote error={movers.error} onRetry={movers.reload} />
        <div className="mover-grid">
          {(movers.data || []).map((m) => (
            <Link key={m.id} to={`/product/${m.id}`} className="mover">
              <ProductImage product={m} className="thumb" label="" />
              <div className="mover-text">
                <span className="name">{m.name}</span>
                <span className="muted small">{[m.setName, m.cardNumber && `#${m.cardNumber}`].filter(Boolean).join(' · ')}</span>
              </div>
              <div className="mover-price">
                <strong className="num">{peso(m.marketPrice)}</strong>
                <ChangePill pct={m.changePct} />
              </div>
            </Link>
          ))}
        </div>
        {movers.data && movers.data.length === 0 && <p className="muted">Record a few market prices in the admin to see movers here.</p>}
      </section>

      <section className="container section-tight category-grid">
        <Link to="/shop?type=SINGLE" className="category cat-blue">
          <span>{counts.SINGLE} cards</span>
          <strong>Singles →</strong>
        </Link>
        <Link to="/shop?type=PACK" className="category cat-mint">
          <span>{counts.PACK} products</span>
          <strong>Sealed packs →</strong>
        </Link>
        <Link to="/shop?type=BUNDLE" className="category cat-red">
          <span>{counts.BUNDLE} bundles</span>
          <strong>Bundles →</strong>
        </Link>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Fresh in the binder</h2>
          <Link to="/shop" className="link">View all →</Link>
        </div>
        {products.loading && !products.data && <Loading />}
        <ErrorNote error={products.error} onRetry={products.reload} />
        <div className="product-grid">
          {fresh.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section id="sell" className="container section">
        <div className="sell-card">
          <div className="foil" />
          <div className="sell-body">
            <div className="sell-copy">
              <h2>Sell or trade your cards to KD Pocket Zone.</h2>
              <p>Get a cash or store-credit offer based on current market prices. Store credit pays [10%] more.</p>
              <a className="btn btn-dark" href={`mailto:${SHOP.email}?subject=Cards%20to%20sell`}>Get an offer</a>
            </div>
            <ol className="steps">
              <li><span>1</span><div><strong>Send a list or photos</strong><p>By email or through our page chat.</p></div></li>
              <li><span>2</span><div><strong>Get your offer</strong><p>Priced card by card, against the market.</p></div></li>
              <li><span>3</span><div><strong>Get paid</strong><p>Cash or store credit once we check the cards.</p></div></li>
            </ol>
          </div>
        </div>
      </section>

      <section className="container narrow section">
        <h2 className="center">Questions</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
