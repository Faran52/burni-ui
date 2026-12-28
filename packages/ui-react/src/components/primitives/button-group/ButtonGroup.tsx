import {
  buttonGroupStyles as styles,
  buttonJoinedMarker as joinedMarker,
  cx,
  part,
  passthrough,
} from '@linteljs/design';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export type ButtonGroupGap = 'none' | 'xs' | 'sm';

export interface ButtonGroupProps extends PassthroughProps {
  readonly children: ReactNode;
  // Required: a group announced without a name is one more thing to step through.
  readonly label: string;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  readonly gap?: ButtonGroupGap | undefined;
  readonly className?: string | undefined;
}

export const ButtonGroup: FC<ButtonGroupProps> = ({
  children,
  label,
  orientation = 'horizontal',
  gap = 'xs',
  className,
  ...rest
}) => {
  return (
    <div
      role="group"
      aria-label={label}
      data-orientation={orientation}
      data-joined={gap === 'none' ? orientation : undefined}
      {...passthrough(rest)}
      {...part(
        cx('ljd-button-group', className),
        joinedMarker,
        styles.root,
        orientation === 'vertical' && styles.vertical,
        styles[gap],
      )}
    >
      {children}
    </div>
  );
};
