import {
  cx,
  dividerLabelStyles as styles,
  part,
  passthrough,
} from '@linteljs/ui';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface DividerLabelProps extends PassthroughProps {
  readonly label: string;
  readonly className?: string | undefined;
}

export const DividerLabel: FC<DividerLabelProps> = ({
  label,
  className,
  ...rest
}) => {
  return (
    <div
      role="separator"
      aria-label={label}
      {...passthrough(rest)}
      {...part(cx('lnt-divider-label', className), styles.root)}
    >
      <span {...part('lnt-divider-label__rule', styles.rule)} />
      <span {...part('lnt-divider-label__text', styles.label)}>{label}</span>
      <span {...part('lnt-divider-label__rule', styles.rule)} />
    </div>
  );
};
