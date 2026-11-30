import React, { useState } from 'react';
import { UpiConfigResponse } from '../../types/order';
import { StatusBadge } from '../pwa/StatusBadge';

interface Props {
  upiConfig: UpiConfigResponse | null;
  approvedAmountInr: number | null;
  orderCode: string | null;
  onSubmitReference: (refId: string) => Promise<void>;
}

export const UpiQrPaymentPanel: React.FC<Props> = ({
  upiConfig,
  approvedAmountInr,
  orderCode,
  onSubmitReference,
}) => {
  const [refId, setRefId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refId.trim()) return;
    setSubmitting(true);
    setErr(null);
    try {
      await onSubmitReference(refId.trim());
      setMsg('Reference recorded. Order payment status is now Verification Pending until confirmed by the owner.');
      setRefId('');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to submit reference');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-studio-ink">Pay using UPI QR</h3>
        {upiConfig?.demo_mode && <StatusBadge label="DEMO — Owner QR Pending" kind="demo" />}
      </div>

      {approvedAmountInr === null ? (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 p-3 rounded">
          UPI payment unlocks once the owner confirms your approved single-shirt amount. Place your order now and track it with your Order ID.
        </p>
      ) : (
        <>
          <div className="text-sm text-slate-700">
            Exact payable amount: <strong className="text-studio-navy text-base">₹{approvedAmountInr}</strong>
          </div>

          {upiConfig?.owner_qr_configured && upiConfig.qr_image_url ? (
            <div className="flex flex-col items-center p-4 border border-slate-200 rounded bg-studio-paper">
              <img src={upiConfig.qr_image_url} alt="Owner-provided UPI QR Code" className="w-52 h-52 object-contain" />
              <p className="text-xs text-slate-600 mt-2">Scan using your own UPI app (GPay, PhonePe, Paytm, BHIM).</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 rounded bg-studio-paper text-center">
              <div className="text-sm font-semibold text-slate-700">Owner UPI QR Code Placeholder (DEMO)</div>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                No UPI ID or QR code is invented here. The business owner uploads their real QR image via the secure Admin Dashboard.
              </p>
            </div>
          )}

          {orderCode && upiConfig?.collect_upi_reference && (
            <form onSubmit={handleSubmit} className="space-y-2 border-t border-slate-100 pt-3">
              <label className="block text-sm font-medium text-slate-800">
                UPI Transaction ID / UTR (Optional reference)
              </label>
              <input
                type="text"
                value={refId}
                onChange={(e) => setRefId(e.target.value)}
                placeholder="Enter reference from your UPI app"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                minLength={6}
                required
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-studio-navy text-white px-4 py-2 rounded text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Reference for Owner Verification'}
              </button>
              {msg && <p className="text-xs text-emerald-800">{msg}</p>}
              {err && <p className="text-xs text-red-700">{err}</p>}
            </form>
          )}
        </>
      )}

      <p className="text-xs text-slate-500 border-t border-slate-100 pt-2">
        {upiConfig?.security_notice ||
          'Never enter your UPI PIN, OTP, card PIN, or bank password on any website. Payment status remains Verification Pending until confirmed by the owner.'}
      </p>
    </div>
  );
};
