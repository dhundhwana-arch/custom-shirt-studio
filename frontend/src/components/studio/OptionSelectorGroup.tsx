import React from 'react';

interface Props<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (val: T) => void;
}

export function OptionSelectorGroup<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = opt === value;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`px-3 py-1.5 text-sm rounded border transition ${
                active
                  ? 'bg-studio-navy text-white border-studio-navy font-medium'
                  : 'bg-white text-slate-800 border-slate-300 hover:border-studio-navy'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
