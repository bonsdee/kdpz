/** The soft color glows behind the frosted-glass bubbles. */
export default function Glows({ small = false }) {
  return (
    <div className={`glows ${small ? 'glows-small' : ''}`} aria-hidden="true">
      <span className="glow glow-blue" />
      <span className="glow glow-red" />
      <span className="glow glow-mint" />
    </div>
  );
}
