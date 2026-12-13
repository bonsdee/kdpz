import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Glows from '../components/Glows.jsx';
import { ErrorNote } from '../components/Status.jsx';
import logo from '../assets/logo.png';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function Login() {
  const { login, loggedIn } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/admin';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (loggedIn) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(username, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <Glows />
      <ThemeToggle className="corner-toggle" />
      <form className="glass login-card" onSubmit={submit}>
        <img src={logo} alt="KD Pocket Zone logo" width="56" height="56" />
        <h1>KDPZ Hub</h1>
        <p className="muted">Sign in to manage products and orders.</p>
        <label className="field">
          <span>Username</span>
          <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label className="field">
          <span>Password</span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <ErrorNote error={error} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
