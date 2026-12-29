import { fileUploadStyles as styles, part } from '@burni-ui/design';
import { Icon } from '@internal';
import { IconButton } from '@primitives/icon-button/IconButton.tsx';

import type { FC } from 'react';

export interface FileRowProps {
  readonly name: string;
  readonly note: string;
  readonly refused?: boolean | undefined;
  readonly removeLabel: string;
  readonly disabled: boolean;
  // Absent draws no button.
  readonly onRemove?: (() => void)
    | undefined;
}

const CLOSE = 12;

export const FileRow: FC<FileRowProps> = ({
  name,
  note,
  refused = false,
  removeLabel,
  disabled,
  onRemove,
}) => {
  const control = { disabled };

  return (
    <li {...part('burni-file-upload__file', styles.row)}>
      <span
        title={name}
        {...part('burni-file-upload__name', styles.name, refused && styles.nameRefused)}
      >
        {name}
      </span>
      <span {...part('burni-file-upload__note', styles.note, refused && styles.noteRefused)}>{note}</span>
      {onRemove !== undefined && (
        <IconButton
          label={removeLabel}
          size="sm"
          control={control}
          onClick={onRemove}
        >
          <Icon name="close" size={CLOSE} />
        </IconButton>
      )}
    </li>
  );
};
