import React from 'react';
import { EstimateResponse } from '../../types/order';
import { StatusBadge } from '../pwa/StatusBadge';

export const EstimateSummary: React.FC<{ estimate: EstimateResponse | null }> = ({ estimate }) => {
  if (!estimate) return <p className="text-sm text-slate-600">Loading estimate...</p>;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-studio-ink">Price Estimate</h3>
        {estimate.estimate_status === 'approved' ? (
          <span className="text-lg font-bold text-studio-navy">₹{estimate.approved_amount_inr}</span>
        ) : (
          <StatusBadge label="Price estimate pending" kind="demo" />
        )}
      </div>
      <p className="text-sm text-slate-700">{estimate.message}</p>
      {estimate.reference_set_note && (
        <p className="text-xs text-slate-500 border-t border-slate-100 pt-2">{estimate.reference_set_note}</p>
      )}
    </div>
  );
};
