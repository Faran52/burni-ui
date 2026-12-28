import {
  cx,
  dividerLabelStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@linteljs/design';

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
  const rootProps = part(cx('ljd-divider-label', className), styles.root);

  return (
    <div
      role="separator"
      aria-label={label}
      {...passthrough(rest)}
      {...rootProps}
    >
      <span {...part('ljd-divider-label__rule', styles.rule)} />
      <span {...part('ljd-divider-label__text', styles.label)}>{label}</span>
      <span {...part('ljd-divider-label__rule', styles.rule)} />
    </div>
  );
};
