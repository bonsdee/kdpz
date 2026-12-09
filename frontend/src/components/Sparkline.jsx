/** Tiny trend line. `values` is a list of numbers, oldest first. With `animate`, it draws itself left to right. */
export default function Sparkline({ values = [], up = true, width = 120, height = 32, animate = false }) {
  if (values.length < 2) return null;
  const nums = values.map(Number);
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  const points = nums
    .map((v, i) => `${((i / (nums.length - 1)) * width).toFixed(1)},${(height - 3 - ((v - min) / span) * (height - 6)).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={`sparkline ${animate ? 'draw' : ''}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke={up ? 'var(--up)' : 'var(--down)'} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
