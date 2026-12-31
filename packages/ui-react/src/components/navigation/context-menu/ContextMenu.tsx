import {
  cx,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { type MenuOptions, useMenu } from '@hooks/useMenu.tsx';
import { machinePart } from '@utils/propsUtils.ts';
import * as menu from '@zag-js/menu';

import type { FC, ReactNode } from 'react';

// Opened from code it would have no pointer to open at.
export interface ContextMenuProps extends PassthroughProps, Omit<MenuOptions, 'open' | 'defaultOpen'> {
  // The area that answers a right click or a long press.
  readonly children: ReactNode;
  // Names the menu, which has no button to be named after.
  readonly label: string;
  readonly className?: string | undefined;
}

export const ContextMenu: FC<ContextMenuProps> = ({
  items,
  onSelect,
  onOpenChange,
  children,
  label,
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const [machineProps, elementProps] = menu.splitProps(rest);

  const {
    api,
    mounted,
    surface,
  } = useMenu({
    ...machineProps,
    items,
    onSelect,
    onOpenChange,
  }, {
    ids: { contextTrigger: elementId },
    positioning: {
      placement: 'bottom-start',
      gutter: 2,
    },
    label,
  });

  const areaClass = cx('burni-context-menu', className);
  const area = machinePart(api.getContextTriggerProps(), areaClass);

  return (
    <>
      <div {...passthrough(elementProps)} {...area}>{children}</div>

      {/* Only while it shows: a list can hold one of these on every row. */}
      {mounted && surface}
    </>
  );
};
