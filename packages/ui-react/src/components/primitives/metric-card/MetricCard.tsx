import {
  cx,
  metricCardStyles as styles,
  part,
} from '@linteljs/ui';

import { Card } from '@primitives/card/Card.tsx';
import { Eyebrow } from '@primitives/eyebrow/Eyebrow.tsx';

import type { PassthroughProps } from '@linteljs/ui';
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
    <Card className={cx('lnt-metric-card', className)} {...rest}>
      <Eyebrow
        size="figure"
        className="lnt-metric-card__label"
        style={styles.label}
      >
        {icon}
        {label}
      </Eyebrow>
      <p {...part('lnt-metric-card__value', styles.value)}>{value}</p>
      {hint !== undefined && (
        <p {...part('lnt-metric-card__hint', styles.hint)}>{hint}</p>
      )}
    </Card>
  );
};
