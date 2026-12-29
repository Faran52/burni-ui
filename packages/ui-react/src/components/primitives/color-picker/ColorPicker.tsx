import {
  ariaAttr,
  colorPickerStyles as styles,
  cx,
  field,
  part,
  passthrough,
  type PassthroughProps,
  popSurface,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as colorPicker from '@zag-js/color-picker';
import { normalizeProps } from '@zag-js/react';
import { noop, omit } from 'es-toolkit';
import {
  type FC,
  type KeyboardEvent,
  type MouseEvent,
  useId,
  useRef,
  useState,
} from 'react';

import { useInDisabledFieldset } from '../fieldset/Fieldset.tsx';
import { useMaterialTier } from '../material/Material.tsx';

import { BLACK, POSITIONING } from './constants.ts';
import { ChannelSlider } from './partials/ChannelSlider.tsx';
import { ColorText } from './partials/ColorText.tsx';
import { readColor, writeColor } from './utils/colorUtils.ts';

export interface ColorSwatch {
  readonly value: string;
  // Names the colour for a screen reader, which cannot see it.
  readonly label: string;
}

export interface ColorPickerProps extends PassthroughProps {
  // Controlled. Hex, rgb(), hsl() or a colour name. Anything else is black, as in the browser's own colour input.
  readonly value: string;
  // Always hex: six digits, or eight for a colour that is see-through.
  readonly onValueChange: (value: string) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  // Lets a colour be see-through. Without it every colour is opaque, the given one too.
  readonly alpha?: boolean | undefined;
  readonly swatches?: readonly ColorSwatch[] | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly readOnly?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly areaLabel?: string | undefined;
  readonly hueLabel?: string | undefined;
  readonly alphaLabel?: string | undefined;
  readonly textLabel?: string | undefined;
  readonly swatchesLabel?: string | undefined;
  readonly className?: string | undefined;
}

const NO_SWATCHES: readonly ColorSwatch[] = [];
const WHOLE = 100;
const STOPS = 'input, button, [tabindex="0"]';

const percent = (share: number): string => {
  const rounded = Math.round(share);

  return `${String(rounded)}%`;
};

export const ColorPicker: FC<ColorPickerProps> = ({
  value,
  onValueChange,
  label,
  hideLabel = false,
  size = 'md',
  alpha = false,
  swatches = NO_SWATCHES,
  name,
  form,
  readOnly = false,
  disabled = false,
  invalid,
  hint,
  error,
  areaLabel = 'Saturation and brightness',
  hueLabel = 'Hue',
  alphaLabel = 'Opacity',
  textLabel = 'Colour code',
  swatchesLabel = 'Swatches',
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const triggerId = elementId ?? `${id}-trigger`;
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const flat = useMaterialTier() === 'flat';
  const inDisabledFieldset = useInDisabledFieldset();
  const locked = disabled || inDisabledFieldset;
  const described = useField({
    disabled,
    hint,
    error,
    invalid,
  });

  // Hex has no hue for a grey, so the colour last picked is kept for as long as it is the owner's.
  const given = readColor(value, alpha) ?? BLACK;
  const [held, setHeld] = useState(given);
  const text = writeColor(given);
  const color = writeColor(held) === text ? held : given;

  const service = useMachine(colorPicker.machine, {
    id,
    ids: {
      trigger: triggerId,
      label: labelId,
    },
    value: color,
    format: 'hsba',
    name,
    readOnly,
    disabled: locked,
    invalid: described.invalid,
    positioning: POSITIONING,
    onValueChange: (details) => {
      const next = writeColor(details.value);

      setHeld(details.value);

      if (next !== text) {
        onValueChange(next);
      }
    },
  });
  const api = colorPicker.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);

  const commitText = (typed: string): void => {
    const next = readColor(typed, alpha);

    if (next !== null) {
      api.setValue(next);
    }
  };

  // The popup is drawn at the end of the page, so Tab would leave from there and not from the trigger.
  const leaveByTab = (event: KeyboardEvent<HTMLElement>): void => {
    const stops = Array.from(event.currentTarget.querySelectorAll(STOPS));
    const { activeElement } = event.currentTarget.ownerDocument;
    const index = stops
      .findIndex((stop) => {
        return stop.contains(activeElement);
      });
    const edge = event.shiftKey ? 0 : stops.length - 1;

    if (event.key === 'Tab' && index === edge) {
      if (event.shiftKey) {
        event.preventDefault();
      }

      triggerRef.current?.focus();
      api.setOpen(false);
    }
  };

  const panelHandlers = { onKeyDown: leaveByTab };
  const labelHandlers = {
    onClick: (event: MouseEvent<HTMLElement>): void => {
      event.preventDefault();
      triggerRef.current?.focus();
    },
  };

  const rootProps = machinePart(api.getRootProps(), cx('burni-color-picker', className), field.root);
  // Zag 1.49 sends a press on the label to a text field in the control, and this one has a button there.
  const ownLabelProps = omit(api.getLabelProps(), ['onClick']);
  const ownTriggerProps = omit(api.getTriggerProps(), ['aria-label']);
  const postedProps = omit(api.getHiddenInputProps(), ['defaultValue']);
  const ownThumbProps = omit(api.getAreaThumbProps(), ['aria-roledescription']);
  const labelProps = machinePart(
    ownLabelProps,
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const triggerProps = machinePart(
    ownTriggerProps,
    'burni-color-picker__trigger',
    reset.bareButton,
    field.shell,
    field[size],
    styles.trigger,
    api.open && styles.triggerOpen,
    described.invalid && field.invalid,
    readOnly && styles.triggerReadOnly,
    disabled && field.disabled,
  );
  const inputProps = machinePart(postedProps, 'burni-color-picker__posted');
  const contentProps = machinePart(
    api.getContentProps(),
    'burni-color-picker__panel',
    ...popSurface(flat, exiting),
    styles.panel,
  );
  const areaProps = machinePart(api.getAreaProps(), 'burni-color-picker__area', styles.area);
  const shadeProps = machinePart(api.getAreaBackgroundProps(), 'burni-color-picker__shade', styles.shade);
  const areaThumbProps = machinePart(
    ownThumbProps,
    'burni-color-picker__thumb',
    reset.focusRing,
    styles.thumb,
  );
  const swatchesProps = machinePart(
    api.getSwatchGroupProps(),
    'burni-color-picker__swatches',
    styles.swatches,
  );
  const chipProps = part('burni-color-picker__chip', styles.chip, styles.paint(text));
  const saturation = percent(api.value.getChannelValue('saturation'));
  const brightness = percent(api.value.getChannelValue('brightness'));
  const opacity = percent(api.value.getChannelValue('alpha') * WHOLE);
  const hue = Math.round(api.value.getChannelValue('hue'));

  return (
    <div {...rootProps}>
      <label
        {...labelProps}
        htmlFor={triggerId}
        {...labelHandlers}
      >
        {label}
      </label>
      <button
        type="button"
        aria-disabled={ariaAttr(readOnly)}
        {...described.getDescribedProps()}
        {...passthrough(rest)}
        {...triggerProps}
        aria-labelledby={`${labelId} ${valueId}`}
        ref={triggerRef}
      >
        <span aria-hidden="true" {...chipProps} />
        <span id={valueId} {...part('burni-color-picker__value', styles.text)}>{text}</span>
        {!readOnly && (
          <span aria-hidden="true" {...part('burni-color-picker__mark', styles.mark)}>
            <Icon name="chevronDown" size={12} />
          </span>
        )}
      </button>
      <input
        {...inputProps}
        aria-hidden="true"
        form={form}
        value={text}
        onChange={noop}
      />
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}

      {portal(
        <div {...api.getPositionerProps()}>
          <div
            ref={setNode}
            {...contentProps}
            {...panelHandlers}
            hidden={!mounted}
          >
            <div {...areaProps}>
              <div {...shadeProps} />
              <div
                {...areaThumbProps}
                aria-label={areaLabel}
                aria-valuetext={`${saturation}, ${brightness}`}
              />
            </div>
            <ChannelSlider
              api={api}
              channel="hue"
              label={hueLabel}
              valueText={`${String(hue)}°`}
            />
            {alpha && (
              <ChannelSlider
                api={api}
                channel="alpha"
                label={alphaLabel}
                valueText={opacity}
              />
            )}
            <ColorText
              value={text}
              label={textLabel}
              disabled={locked}
              readOnly={readOnly}
              onCommit={commitText}
            />
            {swatches.length > 0 && (
              <div {...swatchesProps} aria-label={swatchesLabel}>
                {swatches
                  .map((swatch) => {
                    const swatchColor = readColor(swatch.value, alpha) ?? BLACK;
                    const swatchText = writeColor(swatchColor);
                    const chosen = swatchText === text;
                    const swatchProps = machinePart(
                      api.getSwatchTriggerProps({ value: swatchColor }),
                      'burni-color-picker__swatch',
                      reset.bareButton,
                      reset.focusRing,
                      styles.swatch,
                      styles.paint(swatchText),
                    );

                    return (
                      <button
                        key={swatch.value}
                        type="button"
                        {...swatchProps}
                        aria-label={swatch.label}
                        aria-pressed={chosen}
                      >
                        {chosen && <span {...part('burni-color-picker__dot', styles.swatchDot)} />}
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        </div>,
      )}
    </div>
  );
};
