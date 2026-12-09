import { Link } from 'react-router-dom';
import { changeLabel, peso } from '../format.js';

/** A slowly scrolling strip of market movers. Pauses when you hover it. */
export default function Ticker({ items }) {
  if (!items || items.length === 0) return null;

  const row = (copy) =>
    items.map((m) => {
      const up = Number(m.changePct) >= 0;
      return (
        <Link
          key={`${copy}-${m.id}`}
          to={`/product/${m.id}`}
          className="tick"
          tabIndex={copy ? -1 : undefined}
          aria-hidden={copy ? 'true' : undefined}
        >
          <span className="tick-name">{m.name}</span>
          <strong className="num">{peso(m.marketPrice)}</strong>
          <span className={up ? 'good-text' : 'warn-text'}>{changeLabel(m.changePct)}</span>
        </Link>
      );
    });

  return (
    <div className="ticker" role="region" aria-label="Market movers this week">
      <div className="ticker-track" style={{ '--ticker-duration': `${Math.max(30, items.length * 5)}s` }}>
        {row(0)}
        {/* second copy makes the loop seamless; hidden from screen readers */}
        {row(1)}
      </div>
    </div>
  );
}
