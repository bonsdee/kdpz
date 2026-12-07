import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container narrow section center">
      <h1 className="page-title">This page escaped.</h1>
      <p className="muted">We couldn't find what you were looking for.</p>
      <Link to="/" className="btn btn-primary">Back to the shop</Link>
    </div>
  );
}
