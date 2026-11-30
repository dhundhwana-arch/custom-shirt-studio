import React from 'react';
import { MeasurementsInput } from '../../types/order';

interface Props {
  value: MeasurementsInput;
  onChange: (next: MeasurementsInput) => void;
}

export const MeasurementForm: React.FC<Props> = ({ value, onChange }) => {
  const fields: Array<{ key: keyof MeasurementsInput; label: string; placeholder: string }> = [
    { key: 'collar', label: 'Collar / Neck', placeholder: 'e.g. 15.5' },
    { key: 'chest', label: 'Chest', placeholder: 'e.g. 40' },
    { key: 'waist', label: 'Waist', placeholder: 'e.g. 34' },
    { key: 'shoulder', label: 'Shoulder Width', placeholder: 'e.g. 18' },
    { key: 'sleeve_length', label: 'Sleeve Length', placeholder: 'e.g. 24.5' },
    { key: 'shirt_length', label: 'Shirt Length', placeholder: 'e.g. 29' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-slate-800">
          <input
            type="checkbox"
            checked={value.in_shop_measurement}
            onChange={(e) => onChange({ ...value, in_shop_measurement: e.target.checked })}
          />
          Take my measurements in-shop instead
        </label>
        <div className="flex items-center gap-2 text-sm">
          <span>Unit:</span>
          {(['in', 'cm'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => onChange({ ...value, unit: u })}
              className={`px-2.5 py-1 rounded border text-xs ${
                value.unit === u ? 'bg-studio-navy text-white border-studio-navy' : 'bg-white border-slate-300'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {!value.in_shop_measurement && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fields.map((f) => (
            <label key={f.key} className="block text-sm">
              <span className="text-slate-700 font-medium">
                {f.label} ({value.unit})
              </span>
              <input
                type="number"
                step="0.25"
                placeholder={f.placeholder}
                value={(value[f.key] as number | undefined) ?? ''}
                onChange={(e) =>
                  onChange({
                    ...value,
                    [f.key]: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
};
