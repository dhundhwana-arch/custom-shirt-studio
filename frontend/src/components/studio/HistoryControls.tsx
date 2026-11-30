import React from 'react';

interface Props {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
}

export const HistoryControls: React.FC<Props> = ({ canUndo, canRedo, onUndo, onRedo, onReset }) => (
  <div className="flex items-center gap-2">
    <button
      type="button"
      onClick={onUndo}
      disabled={!canUndo}
      className="px-3 py-1.5 text-xs font-medium rounded border border-slate-300 bg-white disabled:opacity-40"
    >
      Undo
    </button>
    <button
      type="button"
      onClick={onRedo}
      disabled={!canRedo}
      className="px-3 py-1.5 text-xs font-medium rounded border border-slate-300 bg-white disabled:opacity-40"
    >
      Redo
    </button>
    <button
      type="button"
      onClick={onReset}
      className="px-3 py-1.5 text-xs font-medium rounded border border-slate-300 bg-white text-studio-brass"
    >
      Reset
    </button>
  </div>
);
