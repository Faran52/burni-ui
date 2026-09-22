import {
  cx,
  passthrough,
  popperMarker,
  reset,
  selectStyles as styles,
  surface,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import { normalizeProps, useMachine } from '@zag-js/react';
import * as select from '@zag-js/select';
import {
  Fragment,
  useId,
  useMemo,
} from 'react';

import { groupBoundaries, GroupLabel } from '@utils/listUtils.tsx';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';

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

/*
 * Hoisted, because a new object here is a changed machine prop on every render. Zag tears the
 * open-state effects down and sets them up again when a prop changes, and placement is deferred
 * to a frame whose cleanup cancels it, so the panel never gets positioned at all.
 */
const SELECT_POSITIONING = {
  sameWidth: true,
  gutter: 6,
  // Fixed, because the panel is portalled to the body while the page scrolls under it. Absolute
  // positions it once against the document and it drifts the moment anything moves.
  strategy: 'fixed',
} as const;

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
  /*
   * Memoised, and it has to be. A new collection every render is a changed machine prop, which
   * tears the open-state effects down and sets them up again; placement is deferred to a frame
   * and its cleanup cancels that frame, so the panel never gets positioned at all.
   */
  // Same reason as the collection: a fresh array every render restarts the machine effects.
  const selected = useMemo(() => {
    return value === null ? [] : [value];
  }, [value]);

  const collection = useMemo(() => {
    return select.collection({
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
  }, [options]);

  const service = useMachine(select.machine, {
    id,
    collection,
    positioning: SELECT_POSITIONING,
    value: selected,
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
  // The machine writes `hidden` the instant it closes, which removes the panel before
  // an exit could run.
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const chosen = options.find((option) => {
    return option.value === value;
  });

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
    exiting && surface.leaving,
    styles.listbox,
  );

  /*
   * On the positioner, not on the panel. An element carrying `backdrop-filter` re-snapshots what
   * is behind it every frame it moves, and the first frames of a scale land before the snapshot
   * does, so the glass shows as a flat tint and then resolves. Presence tracks this element for
   * the same reason: it is the one the animation is on, and `animationend` is what it waits for.
   */
  const panelMotion = stylex.props(
    popperMarker,
    exiting ? surface.popGone : surface.pop,
  );

  const positioner = api.getPositionerProps();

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
        <div {...positioner} {...panelMotion} ref={setNode}>
          {/* One element, not a wrapper plus a list. Zag puts `hidden` and `data-side` on whatever
              takes getContentProps, so a decorative wrapper around it is a panel that never hides:
              the list goes away and the glass stays, floating over the page. */}
          <ul
            {...api.getContentProps()}
            hidden={!mounted}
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
