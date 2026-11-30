import { useCallback, useState } from 'react';
import { DEFAULT_SHIRT_DESIGN, ShirtDesignConfig } from '../types/shirt';

interface HistoryState {
  past: ShirtDesignConfig[];
  present: ShirtDesignConfig;
  future: ShirtDesignConfig[];
}

export function useDesignHistory(initial: ShirtDesignConfig = DEFAULT_SHIRT_DESIGN) {
  const [history, setHistory] = useState<HistoryState>({
    past: [],
    present: initial,
    future: [],
  });

  const updateDesign = useCallback((patch: Partial<ShirtDesignConfig>) => {
    setHistory((prev) => ({
      past: [...prev.past, prev.present],
      present: { ...prev.present, ...patch },
      future: [],
    }));
  }, []);

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: prev.future.slice(1),
      };
    });
  }, []);

  const reset = useCallback(() => {
    setHistory((prev) => ({
      past: [...prev.past, prev.present],
      present: DEFAULT_SHIRT_DESIGN,
      future: [],
    }));
  }, []);

  return {
    design: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    updateDesign,
    undo,
    redo,
    reset,
  };
}
