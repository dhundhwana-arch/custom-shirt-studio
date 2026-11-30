import React, { lazy, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerShell } from '../components/layout/CustomerShell';
import { HistoryControls } from '../components/studio/HistoryControls';
import { OptionSelectorGroup } from '../components/studio/OptionSelectorGroup';
import { SelectedOptionsTray } from '../components/studio/SelectedOptionsTray';
import { ShirtCanvas2D } from '../components/studio/ShirtCanvas2D';
import { ShirtDesignConfig } from '../types/shirt';

const ShirtPreview3D = lazy(() => import('../components/studio/ShirtPreview3D'));

const COLORS = ['#F8F9FA', '#D9E6F2', '#1E3A5F', '#E3DFD7', '#6C7A89', '#2C3E50'];
const MOBILE_STEPS = ['Color & Fit', 'Collar & Sleeves', 'Cuffs & Pockets', 'Buttons & Thread'] as const;

interface Props {
  design: ShirtDesignConfig;
  fabricLabel: string;
  canUndo: boolean;
  canRedo: boolean;
  onUpdate: (patch: Partial<ShirtDesignConfig>) => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
}

export const StudioPage: React.FC<Props> = ({
  design,
  fabricLabel,
  canUndo,
  canRedo,
  onUpdate,
  onUndo,
  onRedo,
  onReset,
}) => {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [mobileStep, setMobileStep] = useState(0);
  const navigate = useNavigate();

  return (
    <CustomerShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-studio-ink">Visual Shirt Design Studio</h1>
            <p className="text-xs text-slate-600">Customize your shirt in 2D and open the 3D preview anytime.</p>
          </div>
          <div className="flex items-center gap-3">
            <HistoryControls canUndo={canUndo} canRedo={canRedo} onUndo={onUndo} onRedo={onRedo} onReset={onReset} />
            <div className="inline-flex rounded border border-slate-300 overflow-hidden text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                className={`px-3 py-1.5 ${viewMode === '2d' ? 'bg-studio-navy text-white' : 'bg-white text-slate-700'}`}
              >
                2D View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`px-3 py-1.5 ${viewMode === '3d' ? 'bg-studio-navy text-white' : 'bg-white text-slate-700'}`}
              >
                3D Preview
              </button>
            </div>
          </div>
        </div>

        <SelectedOptionsTray design={design} fabricLabel={fabricLabel} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Garment Stage */}
          <div className="lg:col-span-7">
            {viewMode === '2d' ? <ShirtCanvas2D design={design} /> : <ShirtPreview3D design={design} />}
          </div>

          {/* Controls */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 space-y-5">
            {/* Mobile step bar */}
            <div className="flex lg:hidden items-center justify-between border-b border-slate-100 pb-2 text-xs">
              <span className="font-semibold text-studio-navy">
                Step {mobileStep + 1} of {MOBILE_STEPS.length}: {MOBILE_STEPS[mobileStep]}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  disabled={mobileStep === 0}
                  onClick={() => setMobileStep((s) => Math.max(0, s - 1))}
                  className="px-2 py-1 border rounded disabled:opacity-40"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={mobileStep === MOBILE_STEPS.length - 1}
                  onClick={() => setMobileStep((s) => Math.min(MOBILE_STEPS.length - 1, s + 1))}
                  className="px-2 py-1 border rounded disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>

            <div className={mobileStep === 0 ? 'space-y-4' : 'hidden lg:block space-y-4'}>
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">Preview Color</div>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Color ${hex}`}
                      onClick={() => onUpdate({ color: hex })}
                      className={`w-8 h-8 rounded-full border-2 ${
                        design.color === hex ? 'border-studio-navy scale-110' : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
              <OptionSelectorGroup
                label="Fit"
                options={['Slim', 'Regular', 'Relaxed'] as const}
                value={design.fit}
                onChange={(fit) => onUpdate({ fit })}
              />
            </div>

            <div className={mobileStep === 1 ? 'space-y-4' : 'hidden lg:block space-y-4'}>
              <OptionSelectorGroup
                label="Collar"
                options={['Spread', 'Classic Point', 'Mandarin', 'Button-Down'] as const}
                value={design.collar}
                onChange={(collar) => onUpdate({ collar })}
              />
              <OptionSelectorGroup
                label="Sleeves"
                options={['Full Sleeve', 'Half Sleeve'] as const}
                value={design.sleeves}
                onChange={(sleeves) => onUpdate({ sleeves })}
              />
            </div>

            <div className={mobileStep === 2 ? 'space-y-4' : 'hidden lg:block space-y-4'}>
              <OptionSelectorGroup
                label="Cuffs"
                options={['Single Barrel', 'French Cuff', 'Rounded'] as const}
                value={design.cuffs}
                onChange={(cuffs) => onUpdate({ cuffs })}
              />
              <OptionSelectorGroup
                label="Pockets"
                options={['Left Chest', 'None', 'Dual Chest'] as const}
                value={design.pockets}
                onChange={(pockets) => onUpdate({ pockets })}
              />
            </div>

            <div className={mobileStep === 3 ? 'space-y-4' : 'hidden lg:block space-y-4'}>
              <OptionSelectorGroup
                label="Buttons"
                options={['Pearl White', 'Smoke Grey', 'Horn Brown', 'Navy'] as const}
                value={design.buttons}
                onChange={(buttons) => onUpdate({ buttons })}
              />
              <OptionSelectorGroup
                label="Thread"
                options={['Matching', 'Navy Contrast', 'Brass Contrast'] as const}
                value={design.thread}
                onChange={(thread) => onUpdate({ thread })}
              />
            </div>

            <div className="pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => navigate('/measurements')}
                className="w-full bg-studio-navy text-white py-2.5 rounded font-semibold text-sm"
              >
                Continue to Measurements &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
};
