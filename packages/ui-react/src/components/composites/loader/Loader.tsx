import {
  cx,
  loaderStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useFigureTrade } from '@hooks/useFigureTrade.ts';
import { Spinner } from '@primitives/spinner/Spinner.tsx';

import type { FC, ReactNode } from 'react';

export interface LoaderProps extends PassthroughProps {
  // Required, and the accessible name as well as the stage text. The caller translates it.
  readonly label: string;
  // The glyph inside the ring. Optional: the ring reads as a spinner without one.
  readonly icon?: ReactNode;
  readonly className?: string | undefined;
}

export const Loader: FC<LoaderProps> = ({
  label,
  icon,
  className,
  ...rest
}) => {
  const stageRef = useFigureTrade<HTMLParagraphElement>(label);
  const mark = part('burni-loader__mark', styles.mark);

  const rootProps = part(cx('burni-loader', className), styles.root);

  return (
    <div
      role="status"
      aria-live="polite"
      {...passthrough(rest)}
      {...rootProps}
    >
      <Spinner size="xl" className={mark.className}>
        {icon !== undefined && (
          <span {...part('burni-loader__glyph', styles.glyph)}>
            {icon}
          </span>
        )}
      </Spinner>
      <p ref={stageRef} {...part('burni-loader__stage', styles.stage)}>{label}</p>
    </div>
  );
};
