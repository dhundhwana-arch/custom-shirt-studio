import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const ADMIN_NAV = [
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/payments', label: 'UPI Verify Queue' },
  { to: '/admin/fabrics', label: 'Fabrics' },
  { to: '/admin/workshop', label: 'Workshop' },
  { to: '/admin/settings', label: 'QR & Settings' },
  { to: '/admin/audit', label: 'Audit Log' },
];

export const AdminShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const logout = () => {
    sessionStorage.removeItem('css_admin_token');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-studio-ink text-white px-4 h-14 flex items-center justify-between">
        <div className="font-semibold text-sm">Custom Shirt Studio — Admin Dashboard</div>
        <div className="flex items-center gap-4 text-xs">
          <Link to="/" className="text-slate-300 hover:text-white">Customer Site</Link>
          <button type="button" onClick={logout} className="bg-slate-700 px-3 py-1 rounded">
            Sign Out
          </button>
        </div>
      </header>
      <div className="max-w-6xl w-full mx-auto px-4 py-4 flex flex-wrap gap-2 border-b border-slate-200 bg-white">
        {ADMIN_NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className={`px-3 py-1.5 rounded text-xs font-semibold ${
              pathname === n.to ? 'bg-studio-navy text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {n.label}
          </Link>
        ))}
      </div>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">{children}</main>
    </div>
  );
};
