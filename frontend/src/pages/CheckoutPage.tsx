import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CustomerShell } from '../components/layout/CustomerShell';
import { EstimateSummary } from '../components/checkout/EstimateSummary';
import { UpiQrPaymentPanel } from '../components/checkout/UpiQrPaymentPanel';
import { StatusBadge } from '../components/pwa/StatusBadge';
import { api } from '../services/api';
import { CustomerOrder, EstimateResponse, MeasurementsInput, UpiConfigResponse } from '../types/order';
import { FabricItem, ShirtDesignConfig } from '../types/shirt';

interface Props {
  design: ShirtDesignConfig;
  measurements: MeasurementsInput;
  fabricSource: 'customer_own' | 'studio';
  selectedFabric: FabricItem | null;
}

export const CheckoutPage: React.FC<Props> = ({ design, measurements, fabricSource, selectedFabric }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fabricNote, setFabricNote] = useState('');
  const [urgency, setUrgency] = useState<'regular' | 'urgent'>('regular');
  const [paymentMethod, setPaymentMethod] = useState<'upi_qr' | 'pay_at_workshop'>('upi_qr');
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [upiConfig, setUpiConfig] = useState<UpiConfigResponse | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CustomerOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.getEstimate(urgency).then(setEstimate).catch(() => {});
  }, [urgency]);

  useEffect(() => {
    api.getUpiConfig().then(setUpiConfig).catch(() => {});
  }, []);

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const order = await api.createOrder({
        customer_name: customerName,
        customer_phone: customerPhone,
        fabric_source: fabricSource,
        fabric_code: selectedFabric?.code || null,
        fabric_note: fabricNote,
        design,
        measurements,
        urgency,
        payment_method: paymentMethod,
      });
      setCreatedOrder(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerShell>
      <div className="max-w-3xl space-y-6">
        <h1 className="text-2xl font-bold text-studio-ink">Review Estimate &amp; Confirm Order</h1>

        <EstimateSummary estimate={estimate} />

        {!createdOrder ? (
          <form onSubmit={placeOrder} className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Your Name</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Phone Number</span>
                <input
                  type="tel"
                  required
                  minLength={8}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>

            <label className="block text-sm">
              <span className="font-medium text-slate-700">Fabric / Tailoring Note (Optional)</span>
              <input
                type="text"
                value={fabricNote}
                onChange={(e) => setFabricNote(e.target.value)}
                placeholder="e.g. Bringing 2.25m white cotton fabric"
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <div className="font-medium text-slate-700 mb-1">Stitching Priority</div>
                <div className="flex gap-3">
                  {(['regular', 'urgent'] as const).map((u) => (
                    <label key={u} className="inline-flex items-center gap-1.5 capitalize">
                      <input type="radio" checked={urgency === u} onChange={() => setUrgency(u)} />
                      {u}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-medium text-slate-700 mb-1">Payment Method</div>
                <div className="flex gap-3">
                  <label className="inline-flex items-center gap-1.5">
                    <input type="radio" checked={paymentMethod === 'upi_qr'} onChange={() => setPaymentMethod('upi_qr')} />
                    Pay using UPI
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="radio"
                      checked={paymentMethod === 'pay_at_workshop'}
                      onChange={() => setPaymentMethod('pay_at_workshop')}
                    />
                    Pay at Workshop
                  </label>
                </div>
              </div>
            </div>

            {error && <p className="text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="bg-studio-navy text-white px-5 py-2.5 rounded text-sm font-semibold disabled:opacity-50"
            >
              {submitting ? 'Confirming Order...' : 'Confirm Tailoring Order'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="bg-white border border-emerald-300 rounded-lg p-5 space-y-2">
              <div className="text-sm font-semibold text-emerald-900">Order Confirmed: {createdOrder.order_code}</div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge label={`Tailoring: ${createdOrder.tailoring_status}`} kind="tailoring" />
                <StatusBadge label={createdOrder.payment_status} kind="payment" />
              </div>
              <p className="text-xs text-slate-600">
                Save your Order ID <strong>{createdOrder.order_code}</strong> to track progress on the{' '}
                <Link to="/orders" className="underline text-studio-navy">Track Order</Link> page.
              </p>
            </div>

            {paymentMethod === 'upi_qr' && (
              <UpiQrPaymentPanel
                upiConfig={upiConfig}
                approvedAmountInr={createdOrder.approved_amount_inr}
                orderCode={createdOrder.order_code}
                onSubmitReference={async (refId) => {
                  await api.submitUpiReference(createdOrder.order_code, refId);
                  setCreatedOrder({ ...createdOrder, payment_status: 'Verification Pending', upi_reference_id: refId });
                }}
              />
            )}
          </div>
        )}
      </div>
    </CustomerShell>
  );
};
