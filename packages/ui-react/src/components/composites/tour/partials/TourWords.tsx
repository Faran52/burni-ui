import { tourStyles as styles } from '@burni-ui/design';
import { useTurn } from '@hooks/useTurn.ts';
import { machinePart } from '@utils/propsUtils.ts';

import type { FC } from 'react';
import type { TourStep } from '../Tour.tsx';

type MachineProps = Parameters<typeof machinePart>[0];

interface TourWordsProps {
  readonly step: TourStep;
  readonly place: number;
  readonly titleProps: MachineProps;
  readonly detailProps: MachineProps;
}

// Drawn with the card, so the first step arrives with it and only the next ones turn.
export const TourWords: FC<TourWordsProps> = ({
  step,
  place,
  titleProps,
  detailProps,
}) => {
  const turned = useTurn(place);
  const title = machinePart(titleProps, 'burni-tour__title', styles.title, turned);
  const detail = machinePart(detailProps, 'burni-tour__detail', styles.detail, turned);

  return (
    <>
      <h2 key={`title-${step.id}`} {...title}>{step.title}</h2>
      <div key={`detail-${step.id}`} {...detail}>{step.detail}</div>
    </>
  );
};
