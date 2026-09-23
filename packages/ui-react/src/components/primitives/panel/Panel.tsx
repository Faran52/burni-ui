import {
  cx,
  panelStyles as styles,
  part,
} from '@linteljs/ui';

import { Card } from '@primitives/card/Card.tsx';
import { Eyebrow } from '@primitives/eyebrow/Eyebrow.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { EyebrowElement } from '@primitives/eyebrow/Eyebrow.tsx';
import type { FC, ReactNode } from 'react';

export interface PanelProps extends PassthroughProps {
  readonly children: ReactNode;
  // A heading, which is what separates this from a Card: a reader can jump to it.
  readonly title?: string | undefined;
  // The level the page's outline needs here, which no component can know for itself.
  readonly titleAs?: EyebrowElement | undefined;
  readonly className?: string | undefined;
}

export const Panel: FC<PanelProps> = ({
  children,
  title,
  titleAs = 'h4',
  className,
  ...rest
}) => {
  return (
    <Card className={cx('lnt-panel', className)} {...rest}>
      {title !== undefined && titleAs === 'h3' && (
        <h3 {...part('lnt-panel__title', styles.heading, styles.title)}>{title}</h3>
      )}
      {title !== undefined && titleAs !== 'h3' && (
        <Eyebrow
          as={titleAs}
          className="lnt-panel__title"
          style={styles.title}
        >
          {title}
        </Eyebrow>
      )}
      {children}
    </Card>
  );
};
