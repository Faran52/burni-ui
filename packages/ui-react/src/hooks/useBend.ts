import { bendGlass } from '@burni-ui/design';
import { useMaterialTier, useRefraction } from '@components/layout/material/Material.tsx';
import { type RefCallback, useCallback } from 'react';

// On a glass panel, beside whatever else has to have its element. `attach` has to keep its identity.
export const useBend = (attach?: (panel: HTMLElement | null) => void): RefCallback<HTMLElement> => {
  const flat = useMaterialTier() === 'flat';
  const refraction = useRefraction();
  const bends = refraction && !flat;

  return useCallback((panel: HTMLElement) => {
    const straighten = bends ? bendGlass(panel) : undefined;

    attach?.(panel);

    return () => {
      straighten?.();
      attach?.(null);
    };
  }, [attach, bends]);
};
