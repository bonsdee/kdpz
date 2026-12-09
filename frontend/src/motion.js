// Small helpers so every animation respects the visitor's "reduce motion" setting
// and pointer effects only run on devices with a real mouse/trackpad.

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function hasFinePointer() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
}
