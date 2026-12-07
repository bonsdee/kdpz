import { changeLabel } from '../format.js';

/** Green ▲ for up, amber ▼ for down — red stays reserved for the brand. */
export default function ChangePill({ pct, suffix = '' }) {
  if (pct === null || pct === undefined) return <span className="pill pill-muted">—</span>;
  const up = Number(pct) >= 0;
  return (
    <span className={`pill ${up ? 'pill-good' : 'pill-warn'}`}>
      {changeLabel(pct)}
      {suffix}
    </span>
  );
}
