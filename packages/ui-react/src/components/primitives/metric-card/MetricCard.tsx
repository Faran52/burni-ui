import {
  cx,
  metricCardStyles as styles,
  part,
  type PassthroughProps,
} from '@burni-ui/design';

import { Card } from '../card/Card.tsx';
import { Eyebrow } from '../eyebrow/Eyebrow.tsx';

import type { FC, ReactNode } from 'react';

export interface MetricCardProps extends PassthroughProps {
  readonly label: string;
  // Formatted by the caller: this kit has no opinion about thousands separators.
  readonly value: string;
  readonly hint?: string | undefined;
  readonly icon?: ReactNode;
  readonly className?: string | undefined;
}

export const MetricCard: FC<MetricCardProps> = ({
  label,
  value,
  hint,
  icon,
  className,
  ...rest
}) => {
  return (
    <Card className={cx('burni-metric-card', className)} {...rest}>
      <Eyebrow
        size="figure"
        className="burni-metric-card__label"
        style={styles.label}
      >
        {icon}
        {label}
      </Eyebrow>
      <p {...part('burni-metric-card__value', styles.value)}>{value}</p>
      {hint !== undefined && (
        <p {...part('burni-metric-card__hint', styles.hint)}>{hint}</p>
      )}
    </Card>
  );
};
