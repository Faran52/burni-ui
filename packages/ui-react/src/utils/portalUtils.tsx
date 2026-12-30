import { materialStyles, part } from '@burni-ui/design';
import { useMaterialTier } from '@components/layout/material/Material.tsx';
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

// The tokens of a tier reach a popup only through an ancestor, and it left its own behind.
const TierRoot: FC<LayerPortalProps> = ({ children }) => {
  const tier = useMaterialTier();

  return <div data-material={tier} {...part('burni-layer', materialStyles.root)}>{children}</div>;
};

const LayerPortal: FC<LayerPortalProps> = ({ children }) => {
  const layer = use(LayerContext);
  const mounted = useMounted();

  if (!mounted || layer === null) {
    return null;
  }

  return createPortal(<TierRoot>{children}</TierRoot>, layer ?? document.body);
};

const BodyPortal: FC<LayerPortalProps> = ({ children }) => {
  const mounted = useMounted();

  return mounted ? createPortal(<TierRoot>{children}</TierRoot>, document.body) : null;
};

export const portal = (children: ReactNode): ReactNode => {
  return <LayerPortal>{children}</LayerPortal>;
};

export const portalToBody = (children: ReactNode): ReactNode => {
  return <BodyPortal>{children}</BodyPortal>;
};
