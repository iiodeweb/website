'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { preorderPrices, type PreorderPriceItem } from '@/content/pricing';

type PreorderSelectionContextValue = {
  selected: PreorderPriceItem | null;
  selectedId: string;
  setSelectedId: (next: string) => void;
};

const PreorderSelectionContext = createContext<PreorderSelectionContextValue>({
  selected: null,
  selectedId: '',
  setSelectedId: () => {},
});

export function PreorderSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState('');

  const value = useMemo(() => {
    const selected = preorderPrices.find((item) => item.id === selectedId) ?? null;

    return { selected, selectedId, setSelectedId };
  }, [selectedId]);

  return <PreorderSelectionContext.Provider value={value}>{children}</PreorderSelectionContext.Provider>;
}

export function usePreorderSelection(): PreorderSelectionContextValue {
  return useContext(PreorderSelectionContext);
}
