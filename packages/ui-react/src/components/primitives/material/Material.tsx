import {
  cx,
  materialStyles as styles,
  part,
  passthrough,
} from '@linteljs/design';
import { createContext, use } from 'react';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export type MaterialTier = 'chrome' | 'flat';

export type Direction = 'ltr' | 'rtl';

export interface MaterialProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly tier?: MaterialTier | undefined;
  // Unset, a nested Material keeps its parent's.
  readonly dir?: Direction | undefined;
  readonly className?: string | undefined;
}

const MaterialContext = createContext<MaterialTier>('chrome');

const DirectionContext = createContext<Direction>('ltr');

// Context, not `when.ancestor`: every popup portals out, so no tier root is its DOM ancestor.
export const useMaterialTier = (): MaterialTier => {
  return use(MaterialContext);
};

export const useDirection = (): Direction => {
  return use(DirectionContext);
};

export const Material: FC<MaterialProps> = ({
  children,
  tier = 'chrome',
  dir,
  className,
  ...rest
}) => {
  const inherited = useDirection();

  return (
    <MaterialContext value={tier}>
      <DirectionContext value={dir ?? inherited}>
        <div
          data-material={tier}
          dir={dir}
          {...passthrough(rest)}
          {...part(cx('ljd-material-root', className), styles.root)}
        >
          {children}
        </div>
      </DirectionContext>
    </MaterialContext>
  );
};
