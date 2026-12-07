import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import { SHOP } from '../config.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <img src={logo} alt="KD Pocket Zone logo" width="48" height="48" />
          <span className="muted">© {new Date().getFullYear()} {SHOP.name}</span>
        </div>
        <div>
          <strong>Shop</strong>
          <Link to="/shop?type=SINGLE">Singles</Link>
          <Link to="/shop?type=PACK">Sealed</Link>
          <Link to="/shop?type=BUNDLE">Bundles</Link>
        </div>
        <div>
          <strong>Prices</strong>
          <a href="/#movers">Top movers</a>
          <Link to="/shop?sort=price_desc">Chase cards</Link>
        </div>
        <div>
          <strong>Help</strong>
          <Link to="/track">Track an order</Link>
          <a href={`mailto:${SHOP.email}`}>Contact</a>
          <Link to="/admin">Shop admin</Link>
        </div>
      </div>
    </footer>
  );
}
