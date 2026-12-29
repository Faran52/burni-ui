import {
  cx,
  lensPill,
  lensStyles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  switchStyles as styles,
  switchVars as vars,
  travel,
} from '@burni-ui/design';
import { toggle as TOGGLE } from '@burni-ui/tokens';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Lens } from '@internal/index.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as zagSwitch from '@zag-js/switch';
import {
  type FC,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

import { useDirection, useMaterialTier } from '../material/Material.tsx';

import { useHeldKnob } from './hooks/useHeldKnob.ts';

export interface SwitchProps extends PassthroughProps {
  // Controlled. The component holds no state of its own.
  readonly checked: boolean;
  // Takes effect immediately. A switch that needs confirming is the wrong control.
  readonly onChange: (checked: boolean) => void;
  readonly label: string;
  // Submitted with the form, as a checkbox is.
  readonly name?: string | undefined;
  readonly value?: string | undefined;
  readonly form?: string | undefined;
  // Momentary, while a write is in flight.
  readonly busy?: boolean | undefined;
  // Why it cannot be changed, in words. Never opacity alone.
  readonly reason?: string | undefined;
  readonly error?: string | undefined;
  readonly showLabel?: boolean | undefined;
  readonly className?: string | undefined;
}

const LENS = {
  width: 42,
  height: 26,
};
const PILL = lensPill(LENS);

export const Switch: FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  name,
  value = 'on',
  form,
  busy = false,
  reason,
  error,
  showLabel = false,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const trackRef = useRef<HTMLSpanElement>(null);
  const rtl = useDirection() === 'rtl';
  const flat = useMaterialTier() === 'flat';
  const previousRef = useRef(checked);
  const disabled = busy || reason !== undefined;
  // Carries the description id, so dropping it leaves the control pointing at nothing.
  const described = useField({
    hint: reason,
    error,
  });

  const service = useMachine(zagSwitch.machine, {
    id,
    ids: { root: elementId },
    checked,
    disabled,
    invalid: described.invalid,
    label,
    name,
    value,
    form,
    onCheckedChange: (details) => {
      onChange(details.checked);
    },
  });
  const api = zagSwitch.connect(service, normalizeProps);

  useLayoutEffect(() => {
    if (previousRef.current !== checked) {
      travel(trackRef.current, {
        reference: vars['--burni-switch-x'],
        attribute: 'data-state',
        on: 'checked',
        off: 'unchecked',
        open: checked,
        spring: TOGGLE,
      });
    }

    previousRef.current = checked;
  }, [checked]);

  const { held, ...handlers } = useHeldKnob({
    checked,
    disabled,
    rtl,
    onCross: api.setChecked,
  });

  const rootProps = machinePart(
    api.getRootProps(),
    cx(showLabel ? 'burni-switch__label' : 'burni-switch-root', className),
    styles.root,
    showLabel && styles.label,
  );
  const controlProps = machinePart(
    api.getControlProps(),
    'burni-switch',
    reset.focusRing,
    lensStyles.control,
    held && lensStyles.controlHeld,
    lensStyles.size(LENS.width, LENS.height, PILL),
    styles.track,
    rtl && styles.trackRtl,
    disabled && styles.trackDisabled,
  );
  const thumbProps = machinePart(api.getThumbProps(), 'burni-switch__thumb', styles.thumb);
  const labelProps = machinePart(api.getLabelProps(), 'burni-switch__name');

  const state = checked ? 'checked' : 'unchecked';

  return (
    <label
      {...rootProps}
      {...passthrough(rest)}
    >
      {/* The machine renders a checkbox so the control can post with a form. A switch takes
          effect the moment it moves, and that is a different promise to a reader. */}
      <input
        {...described.getDescribedProps()}
        {...api.getHiddenInputProps()}
        role="switch"
        aria-checked={checked}
      />
      <span
        ref={trackRef}
        {...controlProps}
        {...handlers}
      >
        <span
          data-state={state}
          {...part('burni-switch__rail', styles.rail, lensStyles.cut, flat && styles.railFlat)}
        />
        <span {...thumbProps}>
          <Lens
            size={LENS}
            held={held}
            flat={flat}
          >
            <span
              data-state={state}
              {...part('burni-switch__copy', styles.rail, styles.railCopy, flat && styles.railFlat)}
            />
          </Lens>
        </span>
      </span>
      {/* Always drawn: the input's `aria-labelledby` points at it, so omitting it leaves no name. */}
      <span {...part('burni-switch__text', showLabel ? styles.text : reset.srOnly)}>
        <span {...labelProps}>{label}</span>
        {described.showHint && (
          <span {...described.getHintProps(styles.reason)}>{reason}</span>
        )}
        {described.showError && (
          <span {...described.getErrorProps(styles.reason)}>{error}</span>
        )}
      </span>
    </label>
  );
};
