import {
  ariaAttr,
  type Intent,
  optionRowMarker as rowMarker,
  optionStyles as styles,
  part,
  type StyleProp,
} from '@burni-ui/design';
import { machinePart } from '@utils/propsUtils.ts';
import {
  type FC,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

import { Icon } from '../icons/Icon.tsx';

import { FullLabel } from './partials/FullLabel.tsx';

import type { PropTypes } from '@zag-js/react';

export interface ListOption {
  readonly value: string;
  readonly label: string;
  readonly detail?: string | undefined;
  readonly icon?: ReactNode;
  readonly disabled?: boolean | undefined;
  // Starts a new group. The label prints above the first option that carries it.
  readonly group?: string | undefined;
}

export interface OptionProps {
  readonly label: string;
  readonly detail?: string | undefined;
  readonly icon?: ReactNode;
  // A keyboard shortcut, in mono. Menu rows carry one; list rows do not.
  readonly hint?: string | undefined;
  readonly intent?: Intent | undefined;
  readonly disabled?: boolean | undefined;
  // A mark after everything else: the chevron on a row that owns a submenu.
  readonly trailing?: ReactNode;
  // A match highlight, for a row Autocomplete drew from typed text.
  readonly labelNode?: ReactNode;
  // Everything the owning machine puts on the row: role, id, aria-selected, data-highlighted.
  readonly rowProps: PropTypes['element'];
  // Only for a row that can be chosen: it draws the tick.
  readonly indicatorProps?: PropTypes['element'] | undefined;
  readonly style?: StyleProp;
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
      <div
        data-intent={intent === 'default' ? undefined : intent}
        {...machinePart(
          rowProps,
          'burni-option',
          rowMarker,
          styles.row,
          styles.bar,
          intent === 'destructive' && styles.rowDestructive,
          disabled && styles.rowDisabled,
          style,
        )}
      >
        {icon !== undefined && (
          <span {...part('burni-option__icon', styles.icon)}>{icon}</span>
        )}
        <span {...part('burni-option__text', styles.text)}>
          <span ref={labelRef} {...part('burni-option__label', styles.label)}>
            {labelNode ?? label}
          </span>
          {(detail !== undefined || detailLine) && (
            <span {...part('burni-option__detail', styles.detail)} aria-hidden={ariaAttr(detail === undefined)}>
              {detail ?? '\u00a0'}
            </span>
          )}
        </span>
        {hint !== undefined && (
          <span {...part('burni-option__hint', styles.hint)} dir="ltr">{hint}</span>
        )}
        {indicatorProps !== undefined && (
          <span {...machinePart(indicatorProps, 'burni-option__state', styles.state)}>
            <Icon name="check" size={14} />
          </span>
        )}
        {trailing}
      </div>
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
