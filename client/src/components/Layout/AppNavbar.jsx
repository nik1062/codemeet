import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Code2, Bell, Settings, LogOut } from 'lucide-react';

export default function AppNavbar() {
  const location = useLocation();
  const navigate = useNavigate();

  let userName = 'User';
  let userRole = 'candidate';
  try {
    const raw = localStorage.getItem('user');
    if (raw) {
      const parsed = JSON.parse(raw);
      userName = parsed.name || parsed.email || 'User';
      userRole = parsed.role || 'candidate';
    }
  } catch {
    // ignore invalid localStorage JSON
  }

  const initials = userName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems = [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Sessions', to: '/sessions' },
    { label: 'Questions', to: '/questions' },
    { label: 'Analytics', to: '/analytics' },
    { label: 'Organization', to: '/org' }
  ];

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 h-16 bg-signal-white/95 backdrop-blur-md border-b border-bone px-6 flex items-center justify-between">
      <div className="max-w-page w-full mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5 no-underline text-onyx font-display font-extrabold text-[17px] tracking-[-0.03em]">
            <span className="w-8 h-8 rounded-[9px] bg-brand-violet text-signal-white flex items-center justify-center">
              <Code2 size={17} />
            </span>
            <span>CodeMeet AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Workspace Navigation">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-pill ${isActive ? 'active' : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="status-pill status-pill-violet uppercase font-mono hidden sm:inline-flex">
            {userRole}
          </span>
          <Link
            to="/notifications"
            aria-label="Notifications"
            className={`w-9 h-9 rounded-pill border flex items-center justify-center transition-colors ${
              location.pathname === '/notifications'
                ? 'bg-ink-black text-signal-white border-ink-black'
                : 'bg-mist text-carbon border-bone hover:bg-plaster'
            }`}
          >
            <Bell size={15} />
          </Link>
          <Link
            to="/settings"
            aria-label="Settings"
            className={`w-9 h-9 rounded-pill border flex items-center justify-center transition-colors ${
              location.pathname === '/settings'
                ? 'bg-ink-black text-signal-white border-ink-black'
                : 'bg-mist text-carbon border-bone hover:bg-plaster'
            }`}
          >
            <Settings size={15} />
          </Link>
          <div className="w-8 h-8 rounded-pill bg-ink-black text-signal-white text-xs font-bold flex items-center justify-center">
            {initials || 'U'}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-ghost py-1.5 px-3 text-[12.5px]"
            title="Sign Out"
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
