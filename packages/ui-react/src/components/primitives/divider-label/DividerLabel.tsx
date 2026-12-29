import {
  cx,
  dividerLabelStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';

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
  const rootProps = part(cx('burni-divider-label', className), styles.root);

  return (
    <div
      role="separator"
      aria-label={label}
      {...passthrough(rest)}
      {...rootProps}
    >
      <span {...part('burni-divider-label__rule', styles.rule)} />
      <span {...part('burni-divider-label__text', styles.label)}>{label}</span>
      <span {...part('burni-divider-label__rule', styles.rule)} />
    </div>
  );
};
