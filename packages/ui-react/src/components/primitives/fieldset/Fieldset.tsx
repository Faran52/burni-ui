import {
  cx,
  fieldsetStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { FieldNotes } from '@internal';
import {
  createContext,
  type FC,
  type ReactNode,
  use,
} from 'react';

export interface FieldsetProps extends PassthroughProps {
  readonly children: ReactNode;
  // Names the set, so a screen reader hears what its fields have in common.
  readonly label: string;
  // Reaches every control inside, the caller's own included.
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

const DisabledContext = createContext(false);

// The browser disables what it knows as a control. A part with only a tabindex has to ask.
export const useInDisabledFieldset = (): boolean => {
  return use(DisabledContext);
};

export const Fieldset: FC<FieldsetProps> = ({
  children,
  label,
  disabled = false,
  invalid,
  hint,
  error,
  className,
  ...rest
}) => {
  const outerDisabled = useInDisabledFieldset();
  const api = useField({
    hint,
    error,
    invalid,
  });

  const rootProps = part(cx('burni-fieldset', className), styles.root);

  return (
    <fieldset
      disabled={disabled}
      {...api.getDescribedProps()}
      {...passthrough(rest)}
      {...rootProps}
    >
      <legend {...part('burni-fieldset__legend', styles.legend)}>{label}</legend>
      <div {...part('burni-fieldset__body', styles.body, disabled && !outerDisabled && styles.disabled)}>
        <DisabledContext value={disabled || outerDisabled}>
          {children}
        </DisabledContext>
      </div>
      <FieldNotes
        api={api}
        hint={hint}
        error={error}
        style={styles.notes}
      />
    </fieldset>
  );
};
