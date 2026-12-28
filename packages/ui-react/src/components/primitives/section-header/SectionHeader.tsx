import {
  cx,
  part,
  passthrough,
  sectionHeaderStyles as styles,
} from '@linteljs/design';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

// eyebrow is what a report section wears, plain is what a sidebar column wears.
export type SectionCasing = 'eyebrow' | 'plain';

export interface SectionHeaderProps extends PassthroughProps {
  readonly label: string;
  readonly icon?: ReactNode | undefined;
  readonly count?: number | undefined;
  readonly action?: ReactNode | undefined;
  readonly casing?: SectionCasing | undefined;
  readonly className?: string | undefined;
}

export const SectionHeader: FC<SectionHeaderProps> = ({
  label,
  icon,
  count,
  action,
  casing = 'eyebrow',
  className,
  ...rest
}) => {
  const eyebrow = casing === 'eyebrow';

  return (
    <div
      data-casing={casing}
      {...passthrough(rest)}
      {...part(
        cx('ljd-section-header', className),
        styles.root,
        eyebrow ? styles.eyebrow : styles.plain,
      )}
    >
      {icon !== undefined && (
        <span
          aria-hidden="true"
          {...part('ljd-section-header__mark', styles.mark)}
        >
          {icon}
        </span>
      )}
      <span {...part('ljd-section-header__label')}>{label}</span>
      {count !== undefined && (
        <span {...part('ljd-section-header__count', styles.count)}>
          {count.toLocaleString()}
        </span>
      )}
      {action !== undefined && (
        <span {...part('ljd-section-header__action', styles.action, eyebrow && styles.actionReset)}>
          {action}
        </span>
      )}
    </div>
  );
};
