import {
  cx,
  panelStyles as styles,
  part,
  type PassthroughProps,
  type StyleArg,
} from '@burni-ui/design';

import { Card } from '../card/Card.tsx';

import type { FC, ReactNode } from 'react';
import type { EyebrowElement } from '../eyebrow/Eyebrow.tsx';

export type PanelTitleElement = 'h2' | EyebrowElement;

export interface PanelProps extends PassthroughProps {
  readonly children: ReactNode;
  // A heading, which is what separates this from a Card: a reader can jump to it.
  readonly title?: string | undefined;
  // The level the page's outline needs here, which no component can know for itself.
  readonly titleAs?: PanelTitleElement | undefined;
  readonly className?: string | undefined;
}

const LOOK: Readonly<Record<PanelTitleElement, StyleArg>> = {
  h2: [styles.heading, styles.h2],
  h3: styles.heading,
  h4: styles.title,
  p: styles.title,
  span: styles.title,
  dt: styles.title,
};

export const Panel: FC<PanelProps> = ({
  children,
  title,
  titleAs: Title = 'h4',
  className,
  ...rest
}) => {
  return (
    <Card className={cx('burni-panel', className)} {...rest}>
      {title !== undefined && (
        <Title {...part('burni-panel__title', LOOK[Title])}>{title}</Title>
      )}
      {children}
    </Card>
  );
};
