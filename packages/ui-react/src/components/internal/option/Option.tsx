import {
  ariaAttr,
  optionRowMarker as rowMarker,
  optionStyles as styles,
  part,
} from '@linteljs/design';
import {
  useEffect,
  useRef,
  useState,
} from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { Icon } from '@internal/icons/Icon.tsx';

import { FullLabel } from './partials/FullLabel.tsx';

import type { Intent, StyleProp } from '@linteljs/design';
import type { PropTypes } from '@zag-js/react';
import type { FC, ReactNode } from 'react';

export interface ListOption {
  readonly value: string;
  readonly label: string;
  readonly detail?: string | undefined;
  readonly icon?: ReactNode | undefined;
  readonly disabled?: boolean | undefined;
  // Starts a new group. The label prints above the first option that carries it.
  readonly group?: string | undefined;
}

export interface OptionProps {
  readonly label: string;
  readonly detail?: string | undefined;
  readonly icon?: ReactNode | undefined;
  // A keyboard shortcut, in mono. Menu rows carry one; list rows do not.
  readonly hint?: string | undefined;
  readonly intent?: Intent | undefined;
  readonly disabled?: boolean | undefined;
  // A mark after everything else: the chevron on a row that owns a submenu.
  readonly trailing?: ReactNode | undefined;
  // A match highlight, for a row Autocomplete drew from typed text.
  readonly labelNode?: ReactNode | undefined;
  // Everything the owning machine puts on the row: role, id, aria-selected, data-highlighted.
  readonly rowProps: PropTypes['element'];
  // Only for a row that can be chosen: it draws the tick.
  readonly indicatorProps?: PropTypes['element'] | undefined;
  readonly as?: 'li' | 'div' | undefined;
  readonly style?: StyleProp | undefined;
  // Keeps a detail line on a row without one, so a list of mixed rows keeps one height.
  readonly detailLine?: boolean | undefined;
}

export const Option: FC<OptionProps> = ({
  label,
  detail,
  icon,
  hint,
  intent = 'default',
  disabled = false,
  trailing,
  labelNode,
  rowProps,
  indicatorProps,
  as: Element = 'li',
  style,
  detailLine = false,
}) => {
  const labelRef = useRef<HTMLSpanElement>(null);
  const highlighted = 'data-highlighted' in rowProps && rowProps['data-highlighted'] !== undefined;
  const [clamped, setClamped] = useState(false);

  // Observed, not read once: a list highlights its chosen row before the panel shows.
  useEffect(() => {
    const element = labelRef.current;

    if (!highlighted || element === null) {
      return undefined;
    }

    const resize = new ResizeObserver(() => {
      setClamped(element.scrollHeight > element.clientHeight);
    });

    resize.observe(element);

    return () => {
      resize.disconnect();
    };
  }, [highlighted]);

  return (
    <>
      <Element
        data-intent={intent === 'default' ? undefined : intent}
        aria-disabled={ariaAttr(disabled)}
        {...machinePart(
          rowProps,
          'ljd-option',
          rowMarker,
          styles.row,
          styles.bar,
          intent === 'destructive' && styles.rowDestructive,
          disabled && styles.rowDisabled,
          style,
        )}
      >
        {icon !== undefined && (
          <span {...part('ljd-option__icon', styles.icon)}>{icon}</span>
        )}
        <span {...part('ljd-option__text', styles.text)}>
          <span ref={labelRef} {...part('ljd-option__label', styles.label)}>
            {labelNode ?? label}
          </span>
          {(detail !== undefined || detailLine) && (
            <span {...part('ljd-option__detail', styles.detail)} aria-hidden={ariaAttr(detail === undefined)}>
              {detail ?? '\u00a0'}
            </span>
          )}
        </span>
        {hint !== undefined && (
          <span {...part('ljd-option__hint', styles.hint)}>{hint}</span>
        )}
        {indicatorProps !== undefined && (
          <span {...machinePart(indicatorProps, 'ljd-option__state', styles.state)}>
            <Icon name="check" size={14} />
          </span>
        )}
        {trailing}
      </Element>
      {clamped && (
        <FullLabel
          label={label}
          rowId={rowProps.id}
          open={highlighted}
        />
      )}
    </>
  );
};
