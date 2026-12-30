import { useMounted } from '@hooks/useMounted.ts';
import {
  createContext,
  type FC,
  type ReactNode,
  use,
} from 'react';
import { createPortal } from 'react-dom';

interface LayerPortalProps {
  readonly children: ReactNode;
}

// The enclosing Dialog's content, `null` until it mounts: a modal leaves everything outside it inert.
export const LayerContext = createContext<HTMLElement | null | undefined>(undefined);

const LayerPortal: FC<LayerPortalProps> = ({ children }) => {
  const layer = use(LayerContext);
  const mounted = useMounted();

  if (!mounted || layer === null) {
    return null;
  }

  return createPortal(children, layer ?? document.body);
};

const BodyPortal: FC<LayerPortalProps> = ({ children }) => {
  const mounted = useMounted();

  return mounted ? createPortal(children, document.body) : null;
};

export const portal = (children: ReactNode): ReactNode => {
  return <LayerPortal>{children}</LayerPortal>;
};

export const portalToBody = (children: ReactNode): ReactNode => {
  return <BodyPortal>{children}</BodyPortal>;
};
