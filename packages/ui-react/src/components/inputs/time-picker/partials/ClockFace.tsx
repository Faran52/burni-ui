import {
  dataAttr,
  part,
  timePickerStyles as styles,
} from '@burni-ui/design';

import type { FC } from 'react';
import type { ClockMark, ClockUnit } from '../utils/clockUtils.ts';

export interface ClockFaceProps {
  readonly faces: Readonly<Record<ClockUnit, readonly ClockMark[]>>;
  // The one the hand sets. The other is there too, and fades.
  readonly unit: ClockUnit;
  // The copy in white, which shows only inside the circle of the hand.
  readonly lit?: boolean | undefined;
}

const UNITS = ['hour', 'minute'] as const;

export const ClockFace: FC<ClockFaceProps> = ({
  faces,
  unit,
  lit = false,
}) => {
  return UNITS
    .map((kind) => {
      const away = kind !== unit;

      return (
        <div
          key={kind}
          {...part('burni-time-dial__numbers', styles.numbers, away && styles.numbersAway)}
          data-unit={kind}
          data-shown={dataAttr(!away)}
        >
          {faces[kind]
            .map(({
              label,
              angle,
              inner,
              barred,
            }) => {
              const numberProps = part(
                'burni-time-dial__number',
                styles.number,
                styles.numberAt(angle),
                inner && styles.numberInner,
                barred && styles.numberBarred,
                lit && styles.numberLit,
                lit && barred && styles.numberLitBarred,
              );

              return (
                <span
                  key={label}
                  {...numberProps}
                  data-barred={dataAttr(barred)}
                >
                  {label}
                </span>
              );
            })}
        </div>
      );
    });
};
