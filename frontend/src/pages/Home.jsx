import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import useAsync from '../hooks/useAsync.js';
import useParallax from '../hooks/useParallax.js';
import Glows from '../components/Glows.jsx';
import Sparkline from '../components/Sparkline.jsx';
import ChangePill from '../components/ChangePill.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductImage from '../components/ProductImage.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
import Ticker from '../components/Ticker.jsx';
import { ErrorNote, Loading } from '../components/Status.jsx';
import { peso } from '../format.js';
import { FAQ, SHOP, WEEKLY_BRIEF } from '../config.js';

const RANGES = ['1D', '7D', '30D'];

export default function Home() {
  const [range, setRange] = useState('7D');
  const indexes = useAsync(() => api.indexes(), []);
  const movers = useAsync(() => api.movers(range, 6), [range]);
  const ticker = useAsync(() => api.movers('7D', 12), []);
  const products = useAsync(() => api.products({ sort: 'newest' }), []);
  const heroRef = useParallax();

  const all = products.data || [];
  const counts = {
    SINGLE: all.filter((p) => p.type === 'SINGLE').length,
    PACK: all.filter((p) => p.type === 'PACK').length,
    BUNDLE: all.filter((p) => p.type === 'BUNDLE').length,
  };
  const liveIndexes = (indexes.data || []).filter((x) => Number(x.value) > 0);
  const showHeroSide = Boolean(WEEKLY_BRIEF) || liveIndexes.length > 0;
  // Hide "Top movers" until there's real price history (it appears by itself once prices change).
  const showMovers = movers.loading || (movers.data || []).length > 0 || range !== '7D';
  const fresh = [...all.filter((p) => p.featured && p.inStock), ...all.filter((p) => !p.featured && p.inStock)].slice(0, 4);
  // Changing this key replays the stagger animation when new movers arrive.
  const moversKey = `${range}-${(movers.data || []).map((m) => m.id).join('.')}`;

  return (
    <>
      {/* Hero: frosted-glass speech bubbles over drifting brand-colored glows that follow the mouse */}
      <section className="hero" ref={heroRef}>
        <Glows />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="glass bubble bubble-lg enter" style={{ '--d': '0ms' }}>
              <span className="chip-red pop">Gotcha! New stock every Friday</span>
              <h1>
                <span className="line-reveal"><span style={{ '--d': '150ms' }}>Pokémon cards,</span></span>
                <span className="line-reveal">
                  <span style={{ '--d': '300ms' }}>
                    priced fair <span className="holo-text">in pesos.</span>
                  </span>
                </span>
              </h1>
            </div>
            <p className="lead enter" style={{ '--d': '450ms' }}>
              Singles, sealed packs and bundles — every card photographed, every price checked against the market.
            </p>
            <div className="btn-row enter" style={{ '--d': '550ms' }}>
              <Link to="/shop?type=SINGLE" className="btn btn-primary btn-shine">Shop singles</Link>
              <Link to="/shop?type=PACK" className="btn glass">Shop sealed</Link>
            </div>
            <div className="trust-row enter" style={{ '--d': '650ms' }}>
              {SHOP.rating && <span><strong className="stars">★★★★★</strong> {SHOP.rating} on Facebook</span>}
              {SHOP.ordersShipped && <span>{SHOP.ordersShipped} orders shipped</span>}
              <span>Ships nationwide</span>
            </div>
          </div>

          {showHeroSide && (
          <div className="hero-side enter-right" style={{ '--d': '350ms' }}>
            {WEEKLY_BRIEF && (
            <div className="glass bubble bubble-right brief float" style={{ '--float-delay': '0s' }}>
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
            )}
            <div className="index-grid">
              {liveIndexes.map((x, i) => (
                <div key={x.key} className="glass index-card float" style={{ '--float-delay': `${-2 - i * 2.5}s` }}>
                  <span className="muted small">{x.name}</span>
                  <strong className="num">
                    <CountUp value={x.value} format={peso} delay={500 + i * 150} />
                  </strong>
                  <ChangePill pct={x.changePct} suffix={` · ${x.days}D`} />
                  <Sparkline values={x.series} up={Number(x.changePct) >= 0} animate />
                </div>
              ))}
            </div>
          </div>
          )}
        </div>
      </section>

      <Ticker items={ticker.data} />

      {showMovers && (
      <Reveal as="section" id="movers" className="container section">
        <div className="section-head">
          <h2>Top movers</h2>
          <div className="segmented segmented-slide" role="group" aria-label="Time range" style={{ '--seg-index': RANGES.indexOf(range), '--seg-count': RANGES.length }}>
            <span className="seg-thumb" aria-hidden="true" />
            {RANGES.map((r) => (
              <button key={r} type="button" aria-pressed={r === range} onClick={() => setRange(r)}>
                {r}
              </button>
            ))}
          </div>
        </div>
        <ErrorNote error={movers.error} onRetry={movers.reload} />
        <div key={moversKey} className={`mover-grid stagger ${movers.loading ? 'is-loading' : ''}`}>
          {(movers.data || []).map((m, i) => (
            <Link key={m.id} to={`/product/${m.id}`} className="mover" style={{ '--i': i }}>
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
        {movers.data && movers.data.length === 0 && <p className="muted">No price changes in this period yet.</p>}
      </Reveal>
      )}

      <Reveal as="section" className="container section-tight category-grid stagger">
        <Link to="/shop?type=SINGLE" className="category cat-blue" style={{ '--i': 0 }}>
          <span>{counts.SINGLE ? `${counts.SINGLE} ${counts.SINGLE === 1 ? 'card' : 'cards'}` : 'Coming soon'}</span>
          <strong>Singles <span className="arrow" aria-hidden="true">→</span></strong>
        </Link>
        <Link to="/shop?type=PACK" className="category cat-mint" style={{ '--i': 1 }}>
          <span>{counts.PACK ? `${counts.PACK} ${counts.PACK === 1 ? 'product' : 'products'}` : 'Coming soon'}</span>
          <strong>Sealed packs <span className="arrow" aria-hidden="true">→</span></strong>
        </Link>
        <Link to="/shop?type=BUNDLE" className="category cat-red" style={{ '--i': 2 }}>
          <span>{counts.BUNDLE ? `${counts.BUNDLE} ${counts.BUNDLE === 1 ? 'bundle' : 'bundles'}` : 'Coming soon'}</span>
          <strong>Bundles <span className="arrow" aria-hidden="true">→</span></strong>
        </Link>
      </Reveal>

      <Reveal as="section" className="container section">
        <div className="section-head">
          <h2>Fresh in the binder</h2>
          <Link to="/shop" className="link link-arrow">View all <span aria-hidden="true">→</span></Link>
        </div>
        {products.loading && !products.data && <Loading />}
        <ErrorNote error={products.error} onRetry={products.reload} />
        {products.data && fresh.length === 0 && <p className="muted">New stock is on the way — check back soon.</p>}
        <div className="product-grid stagger">
          {fresh.map((p, i) => (
            <ProductCard key={p.id} product={p} style={{ '--i': i }} />
          ))}
        </div>
      </Reveal>

      <Reveal as="section" id="sell" className="container section">
        <div className="sell-card">
          <div className="foil" />
          <div className="sell-body">
            <div className="sell-copy">
              <h2>Sell or trade your cards to KD Pocket Zone.</h2>
              <p>Get a cash or store-credit offer based on current market prices.</p>
              <a className="btn btn-dark btn-shine" href={`mailto:${SHOP.email}?subject=Cards%20to%20sell`}>Get an offer</a>
            </div>
            <ol className="steps stagger">
              <li style={{ '--i': 1 }}><span>1</span><div><strong>Send a list or photos</strong><p>By email or through our page chat.</p></div></li>
              <li style={{ '--i': 2 }}><span>2</span><div><strong>Get your offer</strong><p>Priced card by card, against the market.</p></div></li>
              <li style={{ '--i': 3 }}><span>3</span><div><strong>Get paid</strong><p>Cash or store credit once we check the cards.</p></div></li>
            </ol>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="container narrow section">
        <h2 className="center">Questions</h2>
        <div className="faq stagger">
          {FAQ.map((f, i) => (
            <details key={f.q} style={{ '--i': i }}>
              <summary>
                {f.q}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </>
  );
}
