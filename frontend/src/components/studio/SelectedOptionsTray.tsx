import React from 'react';
import { ShirtDesignConfig } from '../../types/shirt';

export const SelectedOptionsTray: React.FC<{ design: ShirtDesignConfig; fabricLabel: string }> = ({
  design,
  fabricLabel,
}) => (
  <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-700 flex flex-wrap gap-x-4 gap-y-1.5">
    <span><strong>Fabric:</strong> {fabricLabel}</span>
    <span><strong>Collar:</strong> {design.collar}</span>
    <span><strong>Sleeves:</strong> {design.sleeves}</span>
    <span><strong>Cuffs:</strong> {design.cuffs}</span>
    <span><strong>Pockets:</strong> {design.pockets}</span>
    <span><strong>Buttons:</strong> {design.buttons}</span>
    <span><strong>Thread:</strong> {design.thread}</span>
    <span><strong>Fit:</strong> {design.fit}</span>
  </div>
);
