import { createElement } from 'react';

import { iconRegistry } from './iconRegistry.ts';

import type { FC } from 'react';
import type { IconName } from './iconRegistry.ts';

export interface IconProps {
  readonly name: IconName;
  readonly className?: string | undefined;
}

// Decorative by default: an icon in this kit sits beside a word that already says what it is, and
// two announcements of one thing is one too many.
export const Icon: FC<IconProps> = ({ name, className }) => {
  const icon = iconRegistry[name];

  return (
    <svg className={className} viewBox={icon.viewBox} aria-hidden="true" {...icon.attrs}>
      {icon.shapes.map((shape, index) => {
        return createElement(shape.tag, {
          key: `${shape.tag}-${String(index)}`,
          ...shape.attrs,
        });
      })}
    </svg>
  );
};
