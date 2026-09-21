import * as stylex from '@stylexjs/stylex';

import { Icon } from '@internal/icons/Icon.tsx';

import { styles } from '../Toast.stylex.ts';

import type { FC } from 'react';
import type { ToastTone } from '../ToastProvider.tsx';

export interface ToastIconProps {
  readonly tone: ToastTone;
}

// Shape as well as colour, so the difference survives a reader who cannot separate teal from amber.
export const ToastIcon: FC<ToastIconProps> = ({ tone }) => {
  return <Icon name={tone} className={stylex.props(styles.iconSvg).className} />;
};
