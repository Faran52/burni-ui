import {
  cx,
  loaderStyles as styles,
  part,
  passthrough,
} from '@linteljs/design';

import { Spinner } from '@primitives/spinner/Spinner.tsx';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface LoaderProps extends PassthroughProps {
  // Required, and the accessible name as well as the stage text. The caller translates it.
  readonly label: string;
  // The glyph inside the ring. Optional: the ring reads as a spinner without one.
  readonly icon?: ReactNode | undefined;
  readonly className?: string | undefined;
}

export const Loader: FC<LoaderProps> = ({
  label,
  icon,
  className,
  ...rest
}) => {
  const mark = part('ljd-loader__mark', styles.mark);

  return (
    <div
      role="status"
      aria-live="polite"
      {...passthrough(rest)}
      {...part(cx('ljd-loader', className), styles.root)}
    >
      <Spinner size="xl" className={mark.className}>
        {icon !== undefined && (
          <span {...part('ljd-loader__glyph', styles.glyph)}>
            {icon}
          </span>
        )}
      </Spinner>
      <p {...part('ljd-loader__stage', styles.stage)}>{label}</p>
    </div>
  );
};
