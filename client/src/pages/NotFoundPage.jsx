import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-signal-white flex flex-col items-center justify-center text-center p-8">
      <div className="cu-card-mist max-w-md w-full p-12 rounded-card-lg">
        <span className="status-pill status-pill-violet mb-4">ERROR 404</span>
        <h1 className="font-display text-6xl font-extrabold tracking-[-0.04em] text-onyx mb-3">404</h1>
        <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-onyx mb-2">Page Not Found</h2>
        <p className="text-slate-text text-sm mb-8">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary">
          Return Home
        </Link>
      </div>
    </div>
  );
}
