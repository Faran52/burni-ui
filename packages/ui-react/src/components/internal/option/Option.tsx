import {
  cx,
  optionRowMarker as rowMarker,
  optionStyles as styles,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';

import { Icon } from '@internal/icons/Icon.tsx';

import type { StyleProp } from '@linteljs/ui';
import type { PropTypes } from '@zag-js/react';
import type { FC, ReactNode } from 'react';

export type OptionTone = 'default' | 'destructive';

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
  const row = stylex.props(
    rowMarker,
    styles.row,
    tone === 'destructive' && styles.rowDestructive,
    disabled && styles.rowDisabled,
    style,
  );
  const iconProps = stylex.props(styles.icon);
  const textProps = stylex.props(styles.text);
  const detailProps = stylex.props(styles.detail);
  const stateProps = stylex.props(styles.state);
  const hintProps = stylex.props(styles.hint);

  return (
    <Element
      data-tone={tone === 'default' ? undefined : tone}
      aria-disabled={disabled || undefined}
      {...rowProps}
      {...row}
      className={cx('lnt-option', row.className, className)}
    >
      {icon !== undefined && (
        <span {...iconProps} className={cx('lnt-option__icon', iconProps.className)}>{icon}</span>
      )}
      <span {...textProps} className={cx('lnt-option__text', textProps.className)}>
        {labelNode ?? label}
        {detail !== undefined && (
          <span {...detailProps} className={cx('lnt-option__detail', detailProps.className)}>
            {detail}
          </span>
        )}
      </span>
      {hint !== undefined && (
        <span {...hintProps} className={cx('lnt-option__hint', hintProps.className)}>{hint}</span>
      )}
      {selectable && (
        <span {...indicatorProps} {...stateProps} className={cx('lnt-option__state', stateProps.className)}>
          <Icon name="check" size={14} />
        </span>
      )}
      {trailing}
    </Element>
  );
};
