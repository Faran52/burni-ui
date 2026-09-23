import { createContext, use } from 'react';
import { createPortal } from 'react-dom';

import type { FC, ReactNode } from 'react';

interface LayerPortalProps {
  readonly children: ReactNode;
}

// The enclosing Dialog's content, `null` until it mounts: a modal leaves everything outside it inert.
export const LayerContext = createContext<HTMLElement | null | undefined>(undefined);

const LayerPortal: FC<LayerPortalProps> = ({ children }) => {
  const layer = use(LayerContext);

  if (typeof document === 'undefined' || layer === null) {
    return null;
  }

  return createPortal(children, layer ?? document.body);
};

export const portal = (children: ReactNode): ReactNode => {
  return <LayerPortal>{children}</LayerPortal>;
};

export const portalToBody = (children: ReactNode): ReactNode => {
  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(children, document.body);
};
