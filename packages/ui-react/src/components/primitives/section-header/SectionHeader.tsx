import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  sectionHeaderStyles as styles,
} from '@burni-ui/design';

import type { FC, ReactNode } from 'react';

// eyebrow is what a report section wears, plain is what a sidebar column wears.
export type SectionCasing = 'eyebrow' | 'plain';

export interface SectionHeaderProps extends PassthroughProps {
  readonly label: string;
  readonly icon?: ReactNode;
  readonly count?: number | undefined;
  readonly action?: ReactNode;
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

  const rootProps = part(
    cx('burni-section-header', className),
    styles.root,
    eyebrow ? styles.eyebrow : styles.plain,
  );

  return (
    <div
      data-casing={casing}
      {...passthrough(rest)}
      {...rootProps}
    >
      {icon !== undefined && (
        <span
          aria-hidden="true"
          {...part('burni-section-header__mark', styles.mark)}
        >
          {icon}
        </span>
      )}
      <span {...part('burni-section-header__label')}>{label}</span>
      {count !== undefined && (
        <span {...part('burni-section-header__count', styles.count)}>
          {count.toLocaleString()}
        </span>
      )}
      {action !== undefined && (
        <span {...part('burni-section-header__action', styles.action, eyebrow && styles.actionReset)}>
          {action}
        </span>
      )}
    </div>
  );
};
