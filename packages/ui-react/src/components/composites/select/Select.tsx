import {
  cx,
  passthrough,
  popOpen,
  reset,
  selectStyles as styles,
  surface,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import { normalizeProps, useMachine } from '@zag-js/react';
import * as select from '@zag-js/select';
import {
  Fragment,
  useEffect,
  useId,
  useRef,
} from 'react';

import { groupBoundaries, GroupLabel } from '@utils/listUtils.tsx';
import { portal } from '@utils/portalUtils.tsx';

import { useMaterialTier } from '@primitives';

import { Icon } from '@internal';

import { SelectOptionRow } from './partials/SelectOptionRow.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly detail?: string | undefined;
  readonly icon?: ReactNode | undefined;
  readonly disabled?: boolean | undefined;
  // Starts a new group. The label prints above the first option that carries it.
  readonly group?: string | undefined;
}

export interface SelectProps extends PassthroughProps {
  readonly options: readonly SelectOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string) => void;
  readonly label: string;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Select: FC<SelectProps> = ({
  options,
  value,
  onValueChange,
  label,
  placeholder = 'Choose',
  size = 'md',
  disabled = false,
  invalid = false,
  className,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const collection = select.collection({
    items: [...options],
    itemToString: (item) => {
      return item.label;
    },
    itemToValue: (item) => {
      return item.value;
    },
    isItemDisabled: (item) => {
      return item.disabled === true;
    },
  });

  const service = useMachine(select.machine, {
    id,
    collection,
    positioning: {
      sameWidth: true,
      gutter: 6,
    },
    value: value === null ? [] : [value],
    disabled,
    invalid,
    onValueChange: (details) => {
      const next = details.value[0];

      if (next !== undefined) {
        onValueChange(next);
      }
    },
  });

  const api = select.connect(service, normalizeProps);
  const chosen = options.find((option) => {
    return option.value === value;
  });

  const panelRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (api.open) {
      popOpen(panelRef.current);
    }
  }, [api.open]);

  const rootProps = stylex.props(styles.select);
  const controlProps = stylex.props(
    reset.bareButton,
    styles.control,
    size === 'sm' && styles.controlSm,
    size === 'md' && styles.controlMd,
    api.open && styles.controlExpanded,
    disabled && styles.controlDisabled,
  );
  const valueProps = stylex.props(styles.value, chosen === undefined && styles.valuePlaceholder);
  const markProps = stylex.props(styles.mark, api.open && styles.markOpen);
  // The tier arrives through context, not through a marked ancestor: this list portals to
  // document.body, so no Material root is above it in the DOM.
  const listboxProps = stylex.props(
    surface.glass,
    flat && surface.flat,
    styles.listbox,
  );

  return (
    <span
      {...api.getRootProps()}
      {...rootProps}
      className={cx('lnt-select', rootProps.className, className)}
      data-size={size}
      data-open={api.open || undefined}
      {...passthrough(rest)}
    >
      <span {...api.getLabelProps()} {...stylex.props(reset.srOnly)}>{label}</span>
      <button
        {...api.getTriggerProps()}
        {...controlProps}
        className={cx('lnt-select__control', controlProps.className)}
        data-placeholder={chosen === undefined ? '' : undefined}
      >
        <span {...valueProps} className={cx('lnt-select__value', valueProps.className)}>
          {chosen?.label ?? placeholder}
        </span>
      </button>

      <span {...markProps} className={cx('lnt-select__mark', markProps.className)} aria-hidden="true">
        <Icon name="chevronDown" size={12} />
      </span>

      {/* A Card sets backdrop-filter, and a filter creates a stacking context that no z-index and
          no position:fixed escapes. Only leaving the subtree works. */}
      {portal(
        <div {...api.getPositionerProps()}>
          {/* One element, not a wrapper plus a list. Zag puts `hidden` and `data-side` on whatever
              takes getContentProps, so a decorative wrapper around it is a panel that never hides:
              the list goes away and the glass stays, floating over the page. */}
          <ul
            ref={panelRef}
            {...api.getContentProps()}
            {...listboxProps}
            className={cx('lnt-listbox', listboxProps.className)}
          >
            {groupBoundaries(options.map((option) => {
              return option.group;
            })).map(({ group, startsGroup }, index) => {
              const option = options[index];

              if (option === undefined) {
                return null;
              }

              return (
                <Fragment key={option.value}>
                  {startsGroup && group !== undefined && <GroupLabel label={group} />}
                  <SelectOptionRow api={api} option={option} />
                </Fragment>
              );
            })}
          </ul>
        </div>,
      )}
    </span>
  );
};
