import { createPortal } from 'react-dom';

import type { ReactNode } from 'react';

export const portal = (children: ReactNode): ReactNode => {
  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(children, document.body);
};
