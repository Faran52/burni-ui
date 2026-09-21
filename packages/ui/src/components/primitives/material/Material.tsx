import * as stylex from '@stylexjs/stylex';
import { createContext, use } from 'react';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { styles } from './Material.stylex.ts';

import type { PassthroughProps } from '@types';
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
  const rootProps = stylex.props(styles.root);

  return (
    <MaterialContext value={tier}>
      <div
        data-material={tier}
        {...passthrough(rest)}
        {...rootProps}
        className={cx('lnt-material-root', rootProps.className, className)}
      >
        {children}
      </div>
    </MaterialContext>
  );
};
