import {
  colorPickerStyles as styles,
  field,
  part,
  reset,
} from '@burni-ui/design';
import { type FC, useState } from 'react';

export interface ColorTextProps {
  readonly value: string;
  readonly onValueCommit: (text: string) => void;
  readonly label: string;
  readonly disabled: boolean;
  readonly readOnly: boolean;
}

// Zag 1.49 has a field of its own, which drops a typed alpha and keeps showing a colour the owner refused.
export const ColorText: FC<ColorTextProps> = ({
  value,
  onValueCommit,
  label,
  disabled,
  readOnly,
}) => {
  const [draft, setDraft] = useState<string>();

  const commit = (): void => {
    if (draft !== undefined) {
      onValueCommit(draft);
      setDraft(undefined);
    }
  };

  return (
    <div {...part('burni-color-picker__field', field.shell, field.sm)}>
      <input
        {...part('burni-color-picker__input', reset.bareInput, field.control, styles.text)}
        type="text"
        aria-label={label}
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        readOnly={readOnly}
        value={draft ?? value}
        onChange={(event) => {
          setDraft(event.target.value);
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            commit();
          }
        }}
      />
    </div>
  );
};
