import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminShell } from '../../components/layout/AdminShell';
import { StatusBadge } from '../../components/pwa/StatusBadge';
import { api } from '../../services/api';
import { AdminOrder } from '../../types/admin';

const STAGES = ['Order Placed', 'Fabric Checked', 'Cutting', 'Stitching', 'Finishing', 'Ready for Pickup'];

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const token = sessionStorage.getItem('css_admin_token') || '';

  const load = () => {
    if (!token) return navigate('/admin/login');
    api.adminGetOrders(token).then((r) => setOrders(r.orders)).catch(() => navigate('/admin/login'));
  };

  useEffect(load, []);

  return (
    <AdminShell>
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-studio-ink">Orders &amp; Internal Notes</h1>
        {orders.map((o) => (
          <div key={o.order_code} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-studio-navy">{o.order_code}</span> &middot; {o.customer_name} ({o.customer_phone})
              </div>
              <div className="flex gap-2">
                <StatusBadge label={`Tailoring: ${o.tailoring_status}`} kind="tailoring" />
                <StatusBadge label={o.payment_status} kind="payment" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <select
                value={o.tailoring_status}
                onChange={async (e) => {
                  await api.adminUpdateOrder(token, o.order_code, { tailoring_status: e.target.value });
                  load();
                }}
                className="border rounded px-2 py-1 text-xs"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <span className="text-xs text-slate-600">
                Approved Amount: {o.approved_amount_inr !== null ? `₹${o.approved_amount_inr}` : 'Pending'}
              </span>
            </div>
            <div className="border-t border-slate-100 pt-2 space-y-1">
              <div className="text-xs font-semibold text-slate-600">Internal Admin Notes (Never visible to customers)</div>
              {o.internal_notes.map((n) => (
                <div key={n.id} className="text-xs text-slate-700 bg-slate-50 px-2 py-1 rounded">
                  <strong>{n.author}:</strong> {n.note}
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={noteDraft[o.order_code] || ''}
                  onChange={(e) => setNoteDraft({ ...noteDraft, [o.order_code]: e.target.value })}
                  placeholder="Add internal tailoring note..."
                  className="flex-1 border rounded px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const text = (noteDraft[o.order_code] || '').trim();
                    if (!text) return;
                    await api.adminAddNote(token, o.order_code, text);
                    setNoteDraft({ ...noteDraft, [o.order_code]: '' });
                    load();
                  }}
                  className="bg-studio-navy text-white px-3 py-1 rounded text-xs"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
};
