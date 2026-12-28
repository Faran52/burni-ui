import {
  cx,
  metricCardStyles as styles,
  part,
} from '@linteljs/design';

import { Card } from '@primitives/card/Card.tsx';
import { Eyebrow } from '@primitives/eyebrow/Eyebrow.tsx';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface MetricCardProps extends PassthroughProps {
  readonly label: string;
  // Formatted by the caller: this kit has no opinion about thousands separators.
  readonly value: string;
  readonly hint?: string | undefined;
  readonly icon?: ReactNode | undefined;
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
    <Card className={cx('ljd-metric-card', className)} {...rest}>
      <Eyebrow
        size="figure"
        className="ljd-metric-card__label"
        style={styles.label}
      >
        {icon}
        {label}
      </Eyebrow>
      <p {...part('ljd-metric-card__value', styles.value)}>{value}</p>
      {hint !== undefined && (
        <p {...part('ljd-metric-card__hint', styles.hint)}>{hint}</p>
      )}
    </Card>
  );
};
