import {
  cx,
  materialStyles as styles,
  part,
  passthrough,
} from '@linteljs/ui';
import { createContext, use } from 'react';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export type MaterialTier = 'chrome' | 'flat';

export interface MaterialProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly tier?: MaterialTier | undefined;
  readonly className?: string | undefined;
}

const MaterialContext = createContext<MaterialTier>('chrome');

/**
 * Context rather than `stylex.when.ancestor`, which compiles to a DOM descendant selector: every
 * popup in this kit portals to `document.body` to escape a filtered ancestor, so no tier root is
 * its DOM ancestor. Context follows the React tree and reaches them.
 */
export const useMaterialTier = (): MaterialTier => {
  return use(MaterialContext);
};

export const Material: FC<MaterialProps> = ({
  children,
  tier = 'chrome',
  className,
  ...rest
}) => {
  return (
    <MaterialContext value={tier}>
      <div
        data-material={tier}
        {...passthrough(rest)}
        {...part(cx('lnt-material-root', className), styles.root)}
      >
        {children}
      </div>
    </MaterialContext>
  );
};
