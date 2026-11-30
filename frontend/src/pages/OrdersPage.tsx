import React, { useState } from 'react';
import { CustomerShell } from '../components/layout/CustomerShell';
import { StatusBadge } from '../components/pwa/StatusBadge';
import { api } from '../services/api';
import { CustomerOrder } from '../types/order';

export const OrdersPage: React.FC = () => {
  const [code, setCode] = useState('');
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setOrder(null);
    try {
      const data = await api.getOrder(code.trim());
      setOrder(data);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Order not found');
    }
  };

  return (
    <CustomerShell>
      <div className="max-w-xl space-y-5">
        <h1 className="text-2xl font-bold text-studio-ink">Track Tailoring Order</h1>
        <form onSubmit={lookup} className="flex gap-2">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Order ID (e.g. CSS-A1B2C3)"
            className="flex-1 rounded border border-slate-300 bg-white px-3 py-2 text-sm"
            required
          />
          <button type="submit" className="bg-studio-navy text-white px-4 py-2 rounded text-sm font-semibold">
            Track
          </button>
        </form>
        {err && <p className="text-sm text-red-700">{err}</p>}
        {order && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-studio-navy">{order.order_code}</div>
              <div className="text-xs text-slate-500">{order.customer_name}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge label={`Tailoring: ${order.tailoring_status}`} kind="tailoring" />
              <StatusBadge label={order.payment_status} kind="payment" />
            </div>
            <div className="text-sm text-slate-700">
              {order.approved_amount_inr !== null ? `Approved Amount: ₹${order.approved_amount_inr}` : 'Price estimate pending'}
            </div>
            <div className="text-xs text-slate-500">
              Collar: {order.design.collar} &middot; Sleeves: {order.design.sleeves} &middot; Fit: {order.design.fit}
            </div>
          </div>
        )}
      </div>
    </CustomerShell>
  );
};
