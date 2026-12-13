import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import logo from '../assets/logo.png';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function AdminLayout() {
  const { logout } = useAuth();
  return (
    <div className="admin">
      <div className="foil" />
      <div className="admin-shell">
        <aside className="admin-side">
          <Link to="/admin" className="brand">
            <img src={logo} alt="" width="36" height="36" />
            <span>KDPZ Hub</span>
          </Link>
          <nav className="admin-nav" aria-label="Admin">
            <NavLink to="/admin" end>Overview</NavLink>
            <NavLink to="/admin/orders">Orders</NavLink>
            <NavLink to="/admin/products" end>Products</NavLink>
            <NavLink to="/admin/products/new">Add product</NavLink>
          </nav>
          <div className="admin-side-foot">
            <Link to="/" className="link">View shop →</Link>
            <div className="btn-row">
              <ThemeToggle />
              <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>Sign out</button>
            </div>
          </div>
        </aside>
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
