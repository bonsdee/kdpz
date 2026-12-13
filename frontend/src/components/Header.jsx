import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import logo from '../assets/logo.png';
import ThemeToggle from './ThemeToggle.jsx';

export default function Header() {
  const { count } = useCart();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const inputRef = useRef(null);

  // ⌘K / Ctrl+K jumps to the search box.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    navigate(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <>
      <div className="foil" />
      <header className="site-header">
        <div className="container header-row">
          <Link to="/" className="brand">
            <img src={logo} alt="" width="40" height="40" />
            <span>KD Pocket Zone</span>
          </Link>
          <nav className="main-nav" aria-label="Main">
            <NavLink to="/shop?type=SINGLE">Singles</NavLink>
            <NavLink to="/shop?type=PACK">Sealed</NavLink>
            <NavLink to="/shop?type=BUNDLE">Bundles</NavLink>
            <a href="/#movers">Price guide</a>
            <a href="/#sell">Sell to us</a>
          </nav>
          <form className="search" onSubmit={submit} role="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <label htmlFor="site-search" className="sr-only">Search</label>
            <input id="site-search" ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cards, sets, sealed" />
            <kbd>⌘K</kbd>
          </form>
          <div className="header-actions">
            <ThemeToggle />
            <span className="currency">₱ PHP</span>
            <Link to="/cart" className="btn btn-primary btn-sm">
              Cart {count > 0 && <span className="count-badge">{count}</span>}
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
