import React from 'react';

interface Props {
  label: string;
  kind: 'tailoring' | 'payment' | 'demo';
}

export const StatusBadge: React.FC<Props> = ({ label, kind }) => {
  let cls = 'bg-slate-200 text-slate-800';
  if (kind === 'demo') {
    cls = 'bg-amber-100 text-amber-900 border border-amber-300';
  } else if (kind === 'tailoring') {
    cls = 'bg-blue-50 text-studio-navy border border-blue-200';
  } else if (kind === 'payment') {
    if (label === 'Paid') cls = 'bg-emerald-100 text-emerald-900 border border-emerald-300';
    else if (label === 'Verification Pending') cls = 'bg-amber-100 text-amber-900 border border-amber-300';
    else if (label === 'Payment Failed') cls = 'bg-red-100 text-red-900 border border-red-300';
    else cls = 'bg-slate-100 text-slate-800 border border-slate-300';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded ${cls}`}>
      {label}
    </span>
  );
};
