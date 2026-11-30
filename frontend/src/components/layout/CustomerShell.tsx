import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PwaInstallBanner } from '../pwa/PwaInstallBanner';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/fabrics', label: 'Fabrics' },
  { to: '/studio', label: 'Studio' },
  { to: '/orders', label: 'Track Order' },
];

export const CustomerShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-studio-paper">
      <PwaInstallBanner />
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="font-bold text-studio-navy tracking-tight">
            Custom Shirt Studio
          </Link>
          <nav className="hidden sm:flex items-center gap-5 text-sm">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={pathname === n.to ? 'text-studio-navy font-semibold' : 'text-slate-600 hover:text-studio-ink'}
              >
                {n.label}
              </Link>
            ))}
            <Link to="/admin/login" className="text-xs text-slate-400 hover:text-slate-700">
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-20 sm:pb-8">{children}</main>

      <nav className="sm:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 grid grid-cols-4 text-xs z-20">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className={`py-3 text-center font-medium ${
              pathname === n.to ? 'text-studio-navy border-t-2 border-studio-navy' : 'text-slate-600'
            }`}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
};
