import {
  ariaAttr,
  cx,
  field,
  part,
  passthrough,
  type PassthroughProps,
  ratingGroupStyles as styles,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { FieldNotes, Icon } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import * as rating from '@zag-js/rating-group';
import { normalizeProps } from '@zag-js/react';
import {
  compact,
  noop,
  omit,
} from 'es-toolkit';
import {
  type FC,
  useId,
  useRef,
} from 'react';

export interface RatingGroupProps extends PassthroughProps {
  // Controlled. 0 is no rating yet.
  readonly value: number;
  readonly onValueChange: (value: number) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly count?: number | undefined;
  readonly allowHalf?: boolean | undefined;
  // Names one star for a screen reader.
  readonly valueLabel?: ((value: number) => string)
    | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

const STAR = 20;

const starsLabel = (value: number): string => {
  return value === 1 ? '1 star' : `${String(value)} stars`;
};

export const RatingGroup: FC<RatingGroupProps> = ({
  value,
  onValueChange,
  label,
  hideLabel = false,
  count = 5,
  allowHalf = false,
  valueLabel = starsLabel,
  name,
  form,
  required = false,
  readOnly = false,
  disabled = false,
  invalid,
  hint,
  error,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const firstRef = useRef<HTMLSpanElement>(null);
  const described = useField({
    hideLabel,
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(rating.machine, {
    id,
    ids: { control: elementId },
    value,
    count,
    allowHalf,
    name,
    form,
    required,
    readOnly,
    disabled,
    translations: { ratingValueText: valueLabel },
    onValueChange: (details) => {
      onValueChange(details.value);
    },
  });
  const api = rating.connect(service, normalizeProps);

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-rating-group-field', className),
    field.root,
    field.column,
  );
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const controlProps = machinePart(
    api.getControlProps(),
    'burni-rating-group',
    styles.row,
    disabled && styles.disabled,
  );
  // Zag 1.50 posts 0 for no rating, and hides the input from the browser, which then stops a form unsaid.
  const postedProps = omit(api.getHiddenInputProps(), ['hidden', 'defaultValue']);
  const inputProps = machinePart(postedProps, 'burni-rating-group__input', reset.srOnly);
  const emptyStyle = [styles.empty, described.invalid && styles.emptyInvalid];

  return (
    <div {...rootProps}>
      <label {...labelProps}>{label}</label>
      <div
        aria-required={ariaAttr(required)}
        {...passthrough(rest)}
        {...controlProps}
        {...described.getDescribedProps()}
      >
        {api.items
          .map((index) => {
            const state = api.getItemState({ index });
            const itemProps = machinePart(
              api.getItemProps({ index }),
              'burni-rating-group__item',
              reset.focusRing,
              styles.item,
              readOnly && styles.itemReadOnly,
            );
            const fillProps = part(
              'burni-rating-group__fill',
              styles.fill,
              state.highlighted && styles.fillOn,
              // An unlit star waits as a half one, so half of it can light without the other half showing.
              (state.half || (allowHalf && !state.highlighted)) && styles.fillHalf,
            );

            return (
              <span
                key={index}
                ref={index === 1 ? firstRef : null}
                {...itemProps}
              >
                <Icon
                  name="star"
                  size={STAR}
                  className="burni-rating-group__star"
                  style={emptyStyle}
                />
                <span {...fillProps}>
                  <Icon name="star" size={STAR} />
                </span>
              </span>
            );
          })}
        <input
          {...inputProps}
          aria-hidden="true"
          tabIndex={-1}
          value={value > 0 ? value : ''}
          onChange={noop}
          onFocus={() => {
            compact([firstRef.current])
              .forEach((first) => {
                first.focus();
              });
          }}
        />
      </div>
      <FieldNotes
        api={described}
        hint={hint}
        error={error}
      />
    </div>
  );
};
