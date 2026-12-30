import {
  angleSliderStyles as styles,
  ariaAttr,
  cx,
  field,
  lensPill,
  lensStyles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { FieldNotes, Lens } from '@internal/index.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as angleSlider from '@zag-js/angle-slider';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  useId,
  useRef,
} from 'react';

import { useInDisabledFieldset } from '../fieldset/Fieldset.tsx';
import { useDirection, useMaterialTier } from '../material/Material.tsx';

import { useSweep } from './hooks/useSweep.ts';

export interface AngleSliderProps extends PassthroughProps {
  // Controlled, in degrees from 0 to 359. 0 is at the top, and the angle grows clockwise.
  readonly value: number;
  // Fires through the drag.
  readonly onValueChange: (value: number) => void;
  // Fires once on release, for anything expensive.
  readonly onValueCommit?: ((value: number) => void)
    | undefined;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly step?: number | undefined;
  // Renders the figure. Absent prints nothing, and a screen reader hears degrees.
  readonly formatValue?: ((value: number) => string)
    | undefined;
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly readOnly?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

const LAST = 359;

// Zag 1.49 rounds a drag up past the last degree, and sends End there whatever the step is.
const onStep = (value: number, step: number): number => {
  return value > LAST ? 0 : Math.min(value, LAST - LAST % step);
};

const degrees = (value: number): string => {
  return `${String(value)}°`;
};

const LENS = {
  width: 32,
  height: 26,
};
const PILL = lensPill(LENS);

export const AngleSlider: FC<AngleSliderProps> = ({
  value,
  onValueChange,
  onValueCommit,
  label,
  hideLabel = false,
  step = 1,
  formatValue,
  name,
  form,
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
  const flat = useMaterialTier() === 'flat';
  const rtl = useDirection() === 'rtl';
  const inDisabledFieldset = useInDisabledFieldset();
  const inert = disabled || inDisabledFieldset;
  const pendingRef = useRef<number>(null);
  const described = useField({
    hideLabel,
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(angleSlider.machine, {
    id,
    ids: { control: elementId },
    value,
    step,
    readOnly,
    disabled: inert,
    invalid: described.invalid,
    name,
    onValueChange: (details) => {
      const next = onStep(details.value, step);

      pendingRef.current = next;
      onValueChange(next);
    },
    // Zag 1.49 ends a key press before the owner has rendered, with the value from before it.
    onValueChangeEnd: () => {
      onValueCommit?.(pendingRef.current ?? value);
      pendingRef.current = null;
    },
  });
  const api = angleSlider.connect(service, normalizeProps);
  const {
    turn,
    following,
    onPointerDownCapture,
  } = useSweep({
    dragging: api.dragging,
    value: api.value,
    rtl,
  });

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-angle-slider-field', className),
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
    'burni-angle-slider',
    lensStyles.control,
    api.dragging && lensStyles.controlHeld,
    lensStyles.size(LENS.width, LENS.height, PILL),
    styles.dial,
    styles.turned(turn),
    rtl && styles.turnedRtl,
    following && styles.following,
    api.dragging && styles.held,
    readOnly && styles.readOnly,
    disabled && styles.disabled,
  );
  const thumbProps = machinePart(
    api.getThumbProps(),
    'burni-angle-slider__thumb',
    reset.focusRing,
    styles.thumb,
    flat && styles.thumbFlat,
    readOnly && styles.thumbReadOnly,
  );
  const valueTextProps = machinePart(api.getValueTextProps(), 'burni-angle-slider__value', styles.value);

  const railProps = part('burni-angle-slider__rail', styles.rail, rtl && styles.railRtl);

  return (
    <div {...rootProps}>
      <label {...labelProps}>{label}</label>
      <div {...part('burni-angle-slider__row', styles.row)}>
        <div
          {...passthrough(rest)}
          {...controlProps}
          onPointerDownCapture={onPointerDownCapture}
        >
          <div {...part('burni-angle-slider__face', styles.face, lensStyles.cut, lensStyles.cutRound)}>
            <div {...railProps} />
          </div>
          <div
            {...thumbProps}
            {...described.getDescribedProps()}
            aria-valuetext={(formatValue ?? degrees)(value)}
            aria-disabled={ariaAttr(inert)}
            aria-readonly={ariaAttr(readOnly)}
          >
            <Lens
              size={LENS}
              held={api.dragging}
              flat={flat}
              round
            >
              <span {...part('burni-angle-slider__copy', styles.dialCopy)}>
                <span {...railProps} />
              </span>
            </Lens>
          </div>
        </div>
        {formatValue !== undefined && (
          <output {...valueTextProps}>{formatValue(value)}</output>
        )}
      </div>
      <input
        {...api.getHiddenInputProps()}
        form={form}
        disabled={inert}
      />
      <FieldNotes
        api={described}
        hint={hint}
        error={error}
      />
    </div>
  );
};
