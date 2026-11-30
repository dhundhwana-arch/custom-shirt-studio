import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerShell } from '../components/layout/CustomerShell';
import { MeasurementForm } from '../components/checkout/MeasurementForm';
import { MeasurementsInput } from '../types/order';

interface Props {
  measurements: MeasurementsInput;
  onChange: (m: MeasurementsInput) => void;
}

export const MeasurementsPage: React.FC<Props> = ({ measurements, onChange }) => {
  const navigate = useNavigate();
  return (
    <CustomerShell>
      <div className="max-w-2xl space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-studio-ink">Tailoring Measurements</h1>
          <p className="text-sm text-slate-600">
            Enter your measurements or choose in-shop measurement. Measurements are sent only when you place your order and are never cached offline.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <MeasurementForm value={measurements} onChange={onChange} />
        </div>
        <div className="flex justify-between">
          <button type="button" onClick={() => navigate('/studio')} className="px-4 py-2 text-sm border rounded bg-white">
            &larr; Back to Studio
          </button>
          <button type="button" onClick={() => navigate('/checkout')} className="px-5 py-2 text-sm font-semibold rounded bg-studio-navy text-white">
            Review Estimate &amp; Payment &rarr;
          </button>
        </div>
      </div>
    </CustomerShell>
  );
};
