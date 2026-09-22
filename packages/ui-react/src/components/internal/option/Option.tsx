import {
  ariaAttr,
  cx,
  optionRowMarker as rowMarker,
  optionStyles as styles,
  part,
} from '@linteljs/ui';

import { Icon } from '@internal/icons/Icon.tsx';

import type { StyleProp } from '@linteljs/ui';
import type { PropTypes } from '@zag-js/react';
import type { FC, ReactNode } from 'react';

export type OptionTone = 'default' | 'destructive';

/**
 * A row in a list a machine owns: Select, Autocomplete, and any listbox after them.
 *
 * Lives here rather than in the composite that first needed it, because the panel that draws
 * these is shared and an internal cannot depend on which composite rendered it.
 */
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
  readonly tone?: OptionTone | undefined;
  readonly disabled?: boolean | undefined;
  readonly selectable?: boolean | undefined;
  // A mark after everything else: the chevron on a row that owns a submenu.
  readonly trailing?: ReactNode | undefined;
  // A match highlight, for a row Autocomplete drew from typed text.
  readonly labelNode?: ReactNode | undefined;
  // Everything the owning machine puts on the row: role, id, aria-selected, data-highlighted.
  readonly rowProps?: PropTypes['element'] | undefined;
  readonly indicatorProps?: PropTypes['element'] | undefined;
  readonly as?: 'li' | 'div' | undefined;
  readonly style?: StyleProp | undefined;
  readonly className?: string | undefined;
}

export const Option: FC<OptionProps> = ({
  label,
  detail,
  icon,
  hint,
  tone = 'default',
  disabled = false,
  selectable = false,
  trailing,
  labelNode,
  rowProps,
  indicatorProps,
  as: Element = 'li',
  style,
  className,
}) => {
  return (
    <Element
      data-tone={tone === 'default' ? undefined : tone}
      aria-disabled={ariaAttr(disabled)}
      {...rowProps}
      {...part(
        cx('lnt-option', className),
        rowMarker,
        styles.row,
        tone === 'destructive' && styles.rowDestructive,
        disabled && styles.rowDisabled,
        style,
      )}
    >
      {icon !== undefined && (
        <span {...part('lnt-option__icon', styles.icon)}>{icon}</span>
      )}
      <span {...part('lnt-option__text', styles.text)}>
        {labelNode ?? label}
        {detail !== undefined && (
          <span {...part('lnt-option__detail', styles.detail)}>
            {detail}
          </span>
        )}
      </span>
      {hint !== undefined && (
        <span {...part('lnt-option__hint', styles.hint)}>{hint}</span>
      )}
      {selectable && (
        <span {...indicatorProps} {...part('lnt-option__state', styles.state)}>
          <Icon name="check" size={14} />
        </span>
      )}
      {trailing}
    </Element>
  );
};
