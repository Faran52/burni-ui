import * as stylex from '@stylexjs/stylex';
import { createElement } from 'react';

import { cx } from '@utils/propsUtils.ts';

import { styles } from './Icon.stylex.ts';
import { iconRegistry } from './iconRegistry.ts';

import type { StyleProp } from '@types';
import type { FC } from 'react';
import type { IconName } from './iconRegistry.ts';

export interface IconProps {
  readonly name: IconName;
  readonly size?: number | undefined;
  // Per shape, because a stroked path and a filled rect in one mark do not want the same
  // declarations. Checkbox animates its tick and its dash through this.
  readonly shapeStyle?: ((tag: string) => StyleProp | undefined)
    | undefined;
  readonly className?: string | undefined;
}

// Decorative by default: an icon in this kit sits beside a word that already says what it is, and
// two announcements of one thing is one too many.
export const Icon: FC<IconProps> = ({
  name,
  size = 14,
  shapeStyle,
  className,
}) => {
  const icon = iconRegistry[name];
  const svgProps = stylex.props(styles.base, styles.size(size));

  return (
    <svg
      viewBox={icon.viewBox}
      aria-hidden="true"
      {...icon.attrs}
      {...svgProps}
      className={cx(svgProps.className, className)}
    >
      {icon.shapes.map((shape, index) => {
        return createElement(shape.tag, {
          key: `${shape.tag}-${String(index)}`,
          ...shape.attrs,
          ...stylex.props(shapeStyle?.(shape.tag)),
        });
      })}
    </svg>
  );
};
