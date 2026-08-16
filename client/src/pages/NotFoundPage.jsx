import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', padding: '2rem' }}>
      <div className="glass-panel" style={{ padding: '4rem', borderRadius: '16px' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '1rem', color: 'var(--accent-primary)', marginTop: 0 }}>404</h1>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>Page Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>The page you are looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-primary">
          Return Home
        </Link>
      </div>
    </div>
  );
}
