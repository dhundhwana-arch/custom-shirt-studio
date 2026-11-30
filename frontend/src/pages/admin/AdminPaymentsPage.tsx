import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminShell } from '../../components/layout/AdminShell';
import { StatusBadge } from '../../components/pwa/StatusBadge';
import { api } from '../../services/api';
import { PaymentQueueItem } from '../../types/admin';

export const AdminPaymentsPage: React.FC = () => {
  const [queue, setQueue] = useState<PaymentQueueItem[]>([]);
  const navigate = useNavigate();
  const token = sessionStorage.getItem('css_admin_token') || '';

  const load = () => {
    if (!token) return navigate('/admin/login');
    api.adminPaymentQueue(token).then((r) => setQueue(r.queue)).catch(() => navigate('/admin/login'));
  };

  useEffect(load, []);

  return (
    <AdminShell>
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-studio-ink">UPI Payment Verification Queue</h1>
        <p className="text-xs text-slate-600">Verify against your actual bank/UPI statement before marking Paid.</p>
        {queue.map((item) => (
          <div key={item.order_code} className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="font-semibold text-sm text-studio-navy">{item.order_code} &middot; {item.customer_name}</div>
              <div className="text-xs text-slate-600">
                Amount: {item.approved_amount_inr !== null ? `₹${item.approved_amount_inr}` : 'Pending'} &middot; UPI Ref: {item.upi_reference_id || 'None'}
              </div>
              <StatusBadge label={item.payment_status} kind="payment" />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await api.adminVerifyPayment(token, item.order_code, 'Paid', 'Confirmed in owner statement');
                  load();
                }}
                className="bg-emerald-700 text-white px-3 py-1.5 rounded text-xs font-semibold"
              >
                Confirm Paid
              </button>
              <button
                type="button"
                onClick={async () => {
                  await api.adminVerifyPayment(token, item.order_code, 'Payment Failed', 'Not matched in statement');
                  load();
                }}
                className="bg-red-700 text-white px-3 py-1.5 rounded text-xs font-semibold"
              >
                Mark Failed
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
};
