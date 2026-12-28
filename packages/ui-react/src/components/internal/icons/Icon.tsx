import {
  iconRegistry,
  iconStyles as styles,
  part,
} from '@linteljs/design';
import { createElement } from 'react';

import { useDirection } from '@primitives/material/Material.tsx';

import type { IconName, StyleProp } from '@linteljs/design';
import type { FC } from 'react';

export interface IconProps {
  readonly name: IconName;
  readonly size?: number | undefined;
  // Per shape, because a stroked path and a filled rect in one mark do not want the same
  // declarations. Checkbox animates its tick and its dash through this.
  readonly shapeStyle?: ((tag: string) => StyleProp | undefined)
    | undefined;
  readonly style?: StyleProp | undefined;
  readonly className?: string | undefined;
}

// A chevron across the line points along the reading order.
const ALONG_LINE: ReadonlySet<IconName> = new Set(['chevronLeft', 'chevronRight']);

// Decorative by default: an icon in this kit sits beside a word that already says what it is, and
// two announcements of one thing is one too many.
export const Icon: FC<IconProps> = ({
  name,
  size = 14,
  shapeStyle,
  style,
  className,
}) => {
  const icon = iconRegistry[name];
  const mirrored = useDirection() === 'rtl' && ALONG_LINE.has(name);

  return (
    <svg
      viewBox={icon.viewBox}
      aria-hidden="true"
      {...icon.attrs}
      {...part(
        className ?? '',
        styles.base,
        mirrored && styles.mirrored,
        styles.size(size),
        style,
      )}
    >
      {icon.shapes.map((shape, index) => {
        return createElement(shape.tag, {
          key: `${shape.tag}-${String(index)}`,
          ...shape.attrs,
          ...part('ljd-icon__shape', shapeStyle?.(shape.tag)),
        });
      })}
    </svg>
  );
};
