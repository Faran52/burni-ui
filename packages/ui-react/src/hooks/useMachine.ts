import { useMachine as useZagMachine } from '@zag-js/react';

import { useDirection } from '@primitives/material/Material.tsx';

// Every Zag machine defaults to ltr and writes it onto its parts, arrow keys included.
export const useMachine: typeof useZagMachine = (machine, userProps) => {
  const props = {
    dir: useDirection(),
    ...userProps,
  };

  return useZagMachine(machine, props);
};
