import {
  ariaAttr,
  cx,
  field,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  signaturePadStyles as styles,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { FieldNotes } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as signaturePad from '@zag-js/signature-pad';
import { compact, uniq } from 'es-toolkit';
import {
  type FC,
  useId,
  useRef,
} from 'react';

import { Button } from '../../general/button/Button.tsx';
import { useInDisabledFieldset } from '../fieldset/Fieldset.tsx';

import { pictureOf } from './utils/pictureUtils.ts';

export interface SignaturePadProps extends PassthroughProps {
  // Controlled: the strokes, each the `d` of an SVG path on a pad of 360 by 144.
  readonly value: readonly string[];
  // Fires as each stroke ends, and with none when the pad is cleared.
  readonly onValueChange: (value: readonly string[]) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly clearLabel?: string | undefined;
  // Posts the signature as a picture, an SVG data URL, and an empty string while there is none.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly readOnly?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

const PEN: signaturePad.DrawingOptions = { size: 3 };

// With nothing to draw it is a picture, and no stop for the keyboard.
const PICTURE = {
  'role': 'img',
  'tabIndex': undefined,
  'aria-roledescription': undefined,
};

export const SignaturePad: FC<SignaturePadProps> = ({
  value,
  onValueChange,
  label,
  hideLabel = false,
  clearLabel = 'Clear',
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
  const padRef = useRef<HTMLDivElement>(null);
  const inDisabledFieldset = useInDisabledFieldset();
  const inert = disabled || inDisabledFieldset;
  const described = useField({
    hideLabel,
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(signaturePad.machine, {
    id,
    ids: { control: elementId },
    paths: [...value],
    drawing: PEN,
    readOnly,
    disabled: inert,
    invalid: described.invalid,
    name,
    translations: { control: label },
    onDrawEnd: ({ paths }) => {
      onValueChange(paths);
    },
  });
  const api = signaturePad.connect(service, normalizeProps);

  const signed = !api.empty || api.currentPath !== null;

  // The button goes with the last stroke, and would take the focus along.
  const clear = (): void => {
    api.clear();

    compact([padRef.current])
      .forEach((pad) => {
        pad.focus({ preventScroll: true });
      });
  };

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-signature-pad-field', className),
    field.root,
    field.column,
  );
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const padProps = machinePart(
    api.getControlProps(),
    'burni-signature-pad',
    reset.focusRing,
    styles.pad,
    described.invalid && styles.invalid,
    readOnly && styles.readOnly,
    disabled && styles.disabled,
  );
  const inkProps = machinePart(api.getSegmentProps(), 'burni-signature-pad__ink', styles.ink);
  const guideProps = machinePart(
    api.getGuideProps(),
    'burni-signature-pad__guide',
    styles.guide,
    signed && styles.signed,
  );

  return (
    <div {...rootProps}>
      <label {...labelProps}>{label}</label>
      <div {...part('burni-signature-pad__frame', styles.frame)}>
        <div
          ref={padRef}
          {...passthrough(rest)}
          {...padProps}
          {...described.getDescribedProps()}
          {...(readOnly && PICTURE)}
        >
          <div {...guideProps} />
          <svg {...inkProps}>
            {uniq(api.paths)
              .map((path) => {
                return <path key={path} {...api.getSegmentPathProps({ path })} />;
              })}
            {api.currentPath !== null && <path {...api.getSegmentPathProps({ path: api.currentPath })} />}
          </svg>
        </div>
        {!inert && !readOnly && (
          <span
            {...part('burni-signature-pad__clear', styles.clear, api.empty && styles.clearGone)}
            aria-hidden={ariaAttr(api.empty)}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={clear}
            >
              {clearLabel}
            </Button>
          </span>
        )}
      </div>
      <input {...api.getHiddenInputProps({ value: pictureOf(value) })} form={form} />
      <FieldNotes
        api={described}
        hint={hint}
        error={error}
      />
    </div>
  );
};
