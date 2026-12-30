import {
  cx,
  metricCardStyles as styles,
  part,
  type PassthroughProps,
} from '@burni-ui/design';
import { useFigureTrade } from '@hooks/useFigureTrade.ts';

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
  const figureRef = useFigureTrade(value);

  return (
    <Card className={cx('burni-metric-card', className)} {...rest}>
      <Eyebrow
        size="figure"
        className="burni-metric-card__label"
        style={styles.label}
      >
        {icon !== undefined && (
          <span aria-hidden="true" {...part('burni-metric-card__icon', styles.icon)}>{icon}</span>
        )}
        {label}
      </Eyebrow>
      <p {...part('burni-metric-card__value', styles.value)}>
        {/* Keeps a minus sign before its figure in a page that runs right to left. */}
        <bdi ref={figureRef} {...part('burni-metric-card__figure', styles.figure)}>{value}</bdi>
      </p>
      {hint !== undefined && (
        <p {...part('burni-metric-card__hint', styles.hint)}>{hint}</p>
      )}
    </Card>
  );
};
