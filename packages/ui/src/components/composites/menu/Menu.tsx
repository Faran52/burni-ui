import * as stylex from '@stylexjs/stylex';
import * as menu from '@zag-js/menu';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useId } from 'react';
import { createPortal } from 'react-dom';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { styles as material } from '@primitives/material/Material.stylex.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import { Option } from '@internal/option/Option.tsx';

import { styles } from './Menu.stylex.ts';

import type { OptionTone } from '@internal/option/Option.tsx';
import type { PassthroughProps } from '@types';
import type { ReactNode } from 'react';

export interface MenuItem {
  readonly value: string;
  readonly label: string;
  readonly icon?: ReactNode | undefined;
  // A keyboard shortcut, printed in mono. The menu never binds it: the app already did.
  readonly hint?: string | undefined;
  readonly tone?: OptionTone | undefined;
  readonly disabled?: boolean | undefined;
  // Starts a new group. The label prints above the first item that carries it.
  readonly group?: string | undefined;
}

export interface MenuProps extends PassthroughProps {
  readonly items: readonly MenuItem[];
  readonly onSelect: (value: string) => void;
  // What opens it, named as the accessible name of the menu.
  readonly trigger: ReactNode;
  // Required when the trigger has no text of its own.
  readonly label?: string | undefined;
  // Logical, so it flips in Arabic.
  readonly align?: 'start' | 'end' | undefined;
  readonly className?: string | undefined;
}

export const Menu = ({
  items,
  onSelect,
  trigger,
  label,
  align = 'start',
  className,
  ...rest
}: MenuProps): ReactNode => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  const service = useMachine(menu.machine, {
    id,
    positioning: {
      placement: align === 'end' ? 'bottom-end' : 'bottom-start',
      gutter: 6,
    },
    onSelect: (details) => {
      onSelect(details.value);
    },
  });

  const api = menu.connect(service, normalizeProps);
  const panelProps = stylex.props(
    material.surface,
    flat && material.surfaceFlat,
    styles.panel,
  );
  const groupLabelProps = stylex.props(styles.groupLabel);
  const separatorProps = stylex.props(styles.separator, flat && styles.separatorFlat);

  // Worked out before the render rather than during it: a group boundary is a property of the
  // list, and tracking it in a variable the map mutates is a reassignment after render.
  const rows = items.map((item, index) => {
    const previous = items[index - 1]?.group;

    return {
      item,
      startsGroup: item.group !== undefined && item.group !== previous,
      needsRule: index > 0,
    };
  });

  return (
    <>
      <span {...api.getTriggerProps()} aria-label={label} {...passthrough(rest)}>
        {trigger}
      </span>

      {/* A Card sets backdrop-filter, and a filter creates a stacking context that no z-index and
          no position:fixed escapes. Only leaving the subtree works. */}
      {createPortal(
        <div {...api.getPositionerProps()}>
          <ul
            {...api.getContentProps()}
            {...panelProps}
            className={cx('lnt-menu', panelProps.className, className)}
          >
            {rows.map(({
              item,
              startsGroup,
              needsRule,
            }) => {
              return (
                <li key={item.value} role="presentation">
                  {startsGroup && (
                    <>
                      {needsRule && (
                        <div
                          {...separatorProps}
                          className={cx('lnt-menu__separator', separatorProps.className)}
                          role="separator"
                        />
                      )}
                      <div
                        {...groupLabelProps}
                        className={cx('lnt-menu__label', groupLabelProps.className)}
                      >
                        {item.group}
                      </div>
                    </>
                  )}
                  <Option
                    as="div"
                    label={item.label}
                    icon={item.icon}
                    hint={item.hint}
                    tone={item.tone}
                    disabled={item.disabled}
                    rowProps={api.getItemProps({
                      value: item.value,
                      disabled: item.disabled,
                    })}
                  />
                </li>
              );
            })}
          </ul>
        </div>,
        document.body,
      )}
    </>
  );
};
