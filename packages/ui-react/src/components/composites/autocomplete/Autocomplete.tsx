import {
  autocompleteOpenMarker as openMarker,
  autocompleteStyles as styles,
  cx,
  field,
  passthrough,
  popperMarker,
  reset,
  surface,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import * as combobox from '@zag-js/combobox';
import { normalizeProps, useMachine } from '@zag-js/react';
import {
  Fragment,
  useId,
  useMemo,
} from 'react';

import {
  groupBoundaries,
  GroupLabel,
  highlight,
} from '@utils/listUtils.tsx';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';

import { Spinner, useMaterialTier } from '@primitives';

import { Icon, Option } from '@internal';

import type { SelectOption } from '@composites/select/Select.tsx';
import type { PassthroughProps } from '@linteljs/ui';
import type { ReactNode } from 'react';

export interface AutocompleteProps extends PassthroughProps {
  readonly options: readonly SelectOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  // Pass it and filtering is yours, so the list can be remote.
  readonly onInputChange?: ((text: string) => void)
    | undefined;
  // Offers what was typed as a row rather than as a hint.
  readonly allowCustom?: boolean | undefined;
  // A spinner in the field, never an empty list, which says the wrong thing.
  readonly loading?: boolean | undefined;
  readonly emptyLabel?: string | undefined;
  readonly toggleLabel?: string | undefined;
  // Names the row that offers what was typed. The caller translates it.
  readonly createLabel?: ((value: string) => string)
    | undefined;
  readonly className?: string | undefined;
}

/*
 * Hoisted, because a new object here is a changed machine prop on every render. Zag tears the
 * open-state effects down and sets them up again when a prop changes, and placement is deferred
 * to a frame whose cleanup cancels it, so the panel never gets positioned at all.
 */
const FIELD_POSITIONING = {
  sameWidth: true,
  gutter: 6,
  strategy: 'fixed',
} as const;

export const Autocomplete = ({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  placeholder,
  size = 'md',
  disabled = false,
  invalid = false,
  onInputChange,
  allowCustom = false,
  loading = false,
  emptyLabel = 'No matches',
  toggleLabel = 'Show options',
  createLabel = (value) => {
    return `Add ${value}`;
  },
  className,
  ...rest
}: AutocompleteProps): ReactNode => {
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
    return combobox.collection({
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

  const service = useMachine(combobox.machine, {
    id,
    collection,
    positioning: FIELD_POSITIONING,
    disabled,
    invalid,
    allowCustomValue: allowCustom,
    value: selected,
    onValueChange: (details) => {
      const next = details.value[0];

      if (next !== undefined) {
        onValueChange(next);
      }
    },
    onInputValueChange: (details) => {
      onInputChange?.(details.inputValue);
    },
  });

  const api = combobox.connect(service, normalizeProps);
  // The machine writes `hidden` the instant it closes, which removes the panel before
  // an exit could run.
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const rootProps = stylex.props(openMarker, field.root, styles.root);
  const fieldProps = stylex.props(
    field.shell,
    field[size],
    invalid && field.invalid,
    disabled && field.disabled,
  );
  const controlProps = stylex.props(reset.bareButton, field.control);
  const toggleProps = stylex.props(reset.bareButton, reset.focusRing, styles.toggle);
  const labelProps = stylex.props(field.label, hideLabel && reset.srOnly);
  const listboxProps = stylex.props(
    surface.glass,
    flat && surface.flat,
    exiting && surface.leaving,
    styles.listbox,
  );
  const emptyProps = stylex.props(styles.empty);
  const groups = groupBoundaries(options.map((entry) => {
    return entry.group;
  }));
  // Only when the text names nothing that already exists, so the row never duplicates a match.
  const typed = api.inputValue.trim();
  const custom = allowCustom && typed !== '' && !options.some((entry) => {
    return entry.label.toLowerCase() === typed.toLowerCase();
  })
    ? {
        value: typed,
        label: typed,
      }
    : undefined;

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
    <div
      {...api.getRootProps()}
      data-open={api.open ? '' : undefined}
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-autocomplete', rootProps.className, className)}
    >
      <label {...api.getLabelProps()} {...labelProps}>{label}</label>
      <div
        {...api.getControlProps()}
        {...fieldProps}
        data-size={size}
        className={cx('lnt-input', fieldProps.className)}
      >
        <input
          {...api.getInputProps()}
          placeholder={placeholder}
          {...controlProps}
          className={cx('lnt-input__control', controlProps.className)}
        />
        {loading
          ? <Spinner size="sm" />
          : (
              <button
                {...api.getTriggerProps()}
                aria-label={toggleLabel}
                {...toggleProps}
                className={cx('lnt-autocomplete__toggle', toggleProps.className)}
              >
                <Icon name="chevronDown" size={12} />
              </button>
            )}
      </div>

      {portal(
        <div {...positioner} {...panelMotion} ref={setNode}>
          <ul
            {...api.getContentProps()}
            hidden={!mounted}
            {...listboxProps}
            className={cx('lnt-listbox', listboxProps.className)}
          >
            {groups.map(({ group, startsGroup }, index) => {
              const option = options[index];

              if (option === undefined) {
                return null;
              }

              return (
                <Fragment key={option.value}>
                  {startsGroup && group !== undefined && <GroupLabel label={group} />}
                  <Option
                    label={option.label}
                    labelNode={highlight(option.label, api.inputValue)}
                    detail={option.detail}
                    icon={option.icon}
                    disabled={option.disabled}
                    selectable
                    rowProps={api.getItemProps({ item: option })}
                    indicatorProps={api.getItemIndicatorProps({ item: option })}
                  />
                </Fragment>
              );
            })}

            {/* Offered as a row rather than as a hint, because a hint is something to read and a
                row is something to choose. */}
            {custom !== undefined && (
              <Option
                label={createLabel(custom.value)}
                style={styles.create}
                className="lnt-autocomplete__create"
                rowProps={api.getItemProps({ item: custom })}
              />
            )}

            {options.length === 0 && custom === undefined && (
              <li {...emptyProps} className={cx('lnt-listbox__empty', emptyProps.className)}>
                {emptyLabel}
              </li>
            )}
          </ul>
        </div>,
      )}
    </div>
  );
};
