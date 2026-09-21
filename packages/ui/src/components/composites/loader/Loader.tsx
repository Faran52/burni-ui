import * as stylex from '@stylexjs/stylex';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { Spinner } from '@primitives/spinner/Spinner.tsx';

import { styles } from './Loader.stylex.ts';

import type { PassthroughProps } from '@types';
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
  const rootProps = stylex.props(styles.root);
  const markClass = stylex.props(styles.mark).className;
  const glyphProps = stylex.props(styles.glyph);
  const stageProps = stylex.props(styles.stage);

  return (
    <div
      role="status"
      aria-live="polite"
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-loader', rootProps.className, className)}
    >
      <Spinner size="xl" className={cx('lnt-loader__mark', markClass)}>
        {icon !== undefined && (
          <span {...glyphProps} className={cx('lnt-loader__glyph', glyphProps.className)}>
            {icon}
          </span>
        )}
      </Spinner>
      <p {...stageProps} className={cx('lnt-loader__stage', stageProps.className)}>{label}</p>
    </div>
  );
};
