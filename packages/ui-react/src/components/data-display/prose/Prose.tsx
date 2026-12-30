import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  proseStyles as styles,
} from '@burni-ui/design';

import type { FC, ReactNode } from 'react';

export interface ProseProps extends PassthroughProps {
  // What a Markdown parser drew, given `proseElements` as its components.
  readonly children: ReactNode;
  readonly className?: string | undefined;
}

export type { ProseElementProps } from './partials/proseElement.tsx';
export { proseElements } from './partials/proseElements.tsx';

export const Prose: FC<ProseProps> = ({
  children,
  className,
  ...rest
}) => {
  const rootProps = part(cx('burni-prose', className), styles.root);

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      {children}
    </div>
  );
};
