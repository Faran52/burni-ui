import {
  ariaAttr,
  cx,
  field,
  fileUploadStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useEasedHeight } from '@hooks/useEasedHeight.ts';
import { useField } from '@hooks/useField.ts';
import { useFlow } from '@hooks/useFlow.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { FieldNotes } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import * as fileUpload from '@zag-js/file-upload';
import { normalizeProps } from '@zag-js/react';
import {
  compact,
  omit,
  uniqBy,
} from 'es-toolkit';
import {
  type DragEvent,
  type FC,
  useEffect,
  useId,
  useRef,
} from 'react';

import { Button } from '../../general/button/Button.tsx';
import { useInDisabledFieldset } from '../fieldset/Fieldset.tsx';

import { FileRow } from './partials/FileRow.tsx';
import {
  fileKey,
  type FileRefusal,
  refusalLabels,
  refusalsOf,
} from './utils/refusalUtils.ts';

import type { Props as MachineProps } from '@zag-js/file-upload';

export interface FileUploadProps extends PassthroughProps {
  // Controlled. The files that were accepted.
  readonly value: readonly File[];
  readonly onValueChange: (value: File[]) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  // Mime types, like `image/*`, or a record of a mime type to its extensions.
  readonly accept?: MachineProps['accept'];
  // At 1, a new file takes the place of the old one.
  readonly maxFiles?: number | undefined;
  // In bytes.
  readonly maxFileSize?: number | undefined;
  readonly dropLabel?: string | undefined;
  readonly chooseLabel?: string | undefined;
  readonly removeLabel?: ((file: File) => string)
    | undefined;
  readonly refusalLabel?: ((reason: FileRefusal) => string)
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

const removes = (file: File): string => {
  return `Remove ${file.name}`;
};

// A drop the zone does not take would open the file in place of the page.
const refuseDrop = (event: DragEvent<HTMLElement>): void => {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'none';
};

export const FileUpload: FC<FileUploadProps> = ({
  value,
  onValueChange,
  label,
  hideLabel = false,
  accept,
  maxFiles = 1,
  maxFileSize = Number.POSITIVE_INFINITY,
  dropLabel = maxFiles === 1 ? 'Drop a file here' : 'Drop files here',
  chooseLabel = maxFiles === 1 ? 'Choose file' : 'Choose files',
  removeLabel = removes,
  refusalLabel = refusalLabels,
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
  const labelId = `${id}-label`;
  const groupRef = useFlow();
  const contentRef = useEasedHeight();
  const postedRef = useRef<HTMLInputElement>(null);
  const inDisabledFieldset = useInDisabledFieldset();
  const inert = disabled || inDisabledFieldset;
  const described = useField({
    hideLabel,
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(fileUpload.machine, {
    id,
    ids: { label: labelId },
    acceptedFiles: [...value],
    accept,
    maxFiles,
    maxFileSize,
    disabled: inert,
    readOnly,
    invalid: described.invalid,
    onFileAccept: (details) => {
      onValueChange(details.files);
    },
  });
  const api = fileUpload.connect(service, normalizeProps);

  // Posts what the owner holds, where Zag 1.50 posts what was picked, kept by the owner or not.
  useEffect(() => {
    const transfer = new DataTransfer();

    for (const file of value) {
      transfer.items.add(file);
    }

    for (const input of compact([postedRef.current])) {
      input.files = transfer.files;
    }
  }, [value]);

  // The same file dropped twice is refused twice.
  const refused = uniqBy(api.rejectedFiles, ({ file }) => {
    return fileKey(file);
  });

  const focusChoose = (): void => {
    compact([groupRef.current])
      .forEach((group) => {
        group
          .querySelector('button')
          ?.focus();
      });
  };

  const remove = (file: File, type: 'accepted' | 'rejected'): void => {
    // The button that was pressed goes with its row.
    focusChoose();
    api.deleteFile(file, type);
  };

  const rootProps = machinePart(api.getRootProps(), cx('burni-file-upload-field', className), field.root, field.column);
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  // The button inside is what a keyboard and a screen reader press, so the zone is not one too.
  const dropProps = omit(api.getDropzoneProps(), [
    'role',
    'tabIndex',
    'aria-label',
    'aria-disabled',
    'onKeyDown',
  ]);
  const zoneProps = machinePart(
    dropProps,
    'burni-file-upload__zone',
    styles.zone,
    api.dragging && styles.zoneOver,
  );

  return (
    <div {...rootProps} onDragOver={refuseDrop}>
      <label {...labelProps}>{label}</label>
      <div
        {...passthrough(rest)}
        {...described.getDescribedProps()}
        {...part('burni-file-upload', styles.group, disabled && styles.disabled)}
        ref={groupRef}
        id={elementId}
        role="group"
        aria-labelledby={labelId}
        aria-disabled={ariaAttr(inert)}
      >
        <div ref={contentRef}>
          {!readOnly && (
            <div {...zoneProps}>
              <svg aria-hidden="true" {...part('burni-file-upload__edge', styles.edge)}>
                <rect
                  {...part(
                    'burni-file-upload__line',
                    styles.line,
                    described.invalid && styles.lineInvalid,
                    api.dragging && styles.lineOver,
                  )}
                />
              </svg>
              <span>{dropLabel}</span>
              <Button size="sm" control={api.getTriggerProps()}>{chooseLabel}</Button>
              <input {...api.getHiddenInputProps()} />
            </div>
          )}
          {value.length > 0 && (
            <ul {...part('burni-file-upload__files', styles.list)} aria-labelledby={labelId}>
              {value
                .map((file) => {
                  return (
                    <FileRow
                      key={fileKey(file)}
                      name={file.name}
                      note={api.getFileSize(file)}
                      removeLabel={removeLabel(file)}
                      disabled={inert}
                      onRemove={readOnly
                        ? undefined
                        : () => {
                            remove(file, 'accepted');
                          }}
                    />
                  );
                })}
            </ul>
          )}
          <div aria-live="polite">
            {refused.length > 0 && (
              <ul {...part('burni-file-upload__refused', styles.list, value.length > 0 && styles.listAfter)}>
                {refused
                  .map(({ file, errors }) => {
                    const reasons = refusalsOf(errors)
                      .map(refusalLabel)
                      .join(', ');

                    return (
                      <FileRow
                        key={fileKey(file)}
                        name={file.name}
                        note={reasons}
                        refused
                        removeLabel={removeLabel(file)}
                        disabled={inert}
                        onRemove={() => {
                          remove(file, 'rejected');
                        }}
                      />
                    );
                  })}
              </ul>
            )}
          </div>
        </div>
      </div>
      <input
        {...part('burni-file-upload__input', reset.srOnly)}
        ref={postedRef}
        type="file"
        multiple
        name={name}
        form={form}
        required={required && !readOnly}
        disabled={inert}
        aria-hidden="true"
        tabIndex={-1}
        onFocus={focusChoose}
      />
      <FieldNotes
        api={described}
        hint={hint}
        error={error}
      />
    </div>
  );
};
