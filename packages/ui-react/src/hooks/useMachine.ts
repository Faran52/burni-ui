import { useDirection } from '@components/layout/material/Material.tsx';
import { useMachine as useZagMachine } from '@zag-js/react';

// Every Zag machine defaults to ltr and writes it onto its parts, arrow keys included.
export const useMachine: typeof useZagMachine = (machine, userProps) => {
  const props = {
    dir: useDirection(),
    ...userProps,
  };

  return useZagMachine(machine, props);
};
