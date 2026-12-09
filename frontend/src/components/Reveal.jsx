import { useEffect, useRef, useState } from 'react';

/**
 * Fades and slides its content in the first time it scrolls into view.
 * Add className="stagger" to a grid inside it (with style={{ '--i': index }} on each item)
 * to make the items arrive one after another.
 */
export default function Reveal({ as: Tag = 'div', className = '', threshold = 0.15, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return (
    <Tag ref={ref} className={`reveal ${shown ? 'is-visible' : ''} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
