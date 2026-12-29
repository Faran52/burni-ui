import {
  cx,
  datePickerStyles as styles,
  reset,
} from '@burni-ui/design';
import { Icon } from '@internal';
import { DateField, type DateFieldProps } from '@primitives/date-input/partials/DateField.tsx';
import { machinePart } from '@utils/propsUtils.ts';

import type {
  ButtonHTMLAttributes,
  FC,
  MouseEvent,
  Ref,
} from 'react';
import type { PickerProps } from '../DatePicker.tsx';

export interface PickerFieldProps extends Omit<DateFieldProps, 'trailing'>, Pick<PickerProps, 'isDateUnavailable'> {
  readonly open: boolean;
  readonly triggerRef: Ref<HTMLButtonElement>;
  readonly triggerProps: ButtonHTMLAttributes<HTMLButtonElement>;
}

// The field takes a press anywhere in it as one on its date.
const keepPress = (event: MouseEvent<HTMLElement>): void => {
  event.stopPropagation();
};

// The date and the button that opens its calendar, wherever that is drawn.
export const PickerField: FC<PickerFieldProps> = ({
  open,
  triggerRef,
  triggerProps,
  isDateUnavailable,
  value,
  readOnly,
  invalid,
  className,
  ...field
}) => {
  const barred = value !== null && isDateUnavailable?.(value) === true;
  const buttonProps = machinePart(
    triggerProps,
    'burni-date-picker__trigger',
    reset.bareButton,
    reset.focusRing,
    styles.trigger,
    open && styles.triggerOpen,
  );

  const trigger = (
    <button
      type="button"
      {...buttonProps}
      ref={triggerRef}
      onMouseDown={keepPress}
    >
      <Icon name="calendar" size={14} />
    </button>
  );

  return (
    <DateField
      {...field}
      value={value}
      readOnly={readOnly}
      invalid={invalid ?? (barred || undefined)}
      trailing={readOnly === true ? undefined : trigger}
      className={cx('burni-date-picker', className)}
    />
  );
};
