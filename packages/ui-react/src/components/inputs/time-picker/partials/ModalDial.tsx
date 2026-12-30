import { datePickerStyles as styles } from '@burni-ui/design';
import {
  type FC,
  type RefObject,
  useRef,
  useState,
} from 'react';

import { Button } from '../../../general/button/Button.tsx';
import { DialogWindow } from '../../../overlays/dialog/Dialog.tsx';
import { writtenAt } from '../utils/clockUtils.ts';

import { TimeDial, type TimeDialProps } from './TimeDial.tsx';

type Shared = 'minutes' | 'onMinutesChange' | 'limits' | 'step' | 'locale' | 'emptyLabel';

export interface ModalDialProps extends Pick<TimeDialProps, Shared> {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
  readonly label: string;
  readonly triggerLabel: string;
  readonly cancelLabel: string;
  readonly doneLabel: string;
}

export const ModalDial: FC<ModalDialProps> = ({
  open,
  onClose,
  triggerRef,
  minutes,
  onMinutesChange,
  label,
  locale,
  triggerLabel,
  cancelLabel,
  doneLabel,
  ...dial
}) => {
  const faceRef = useRef<HTMLDivElement>(null);
  // Each opening is a dial of its own, which starts from the time and not from the choice last dropped.
  const [draft, setDraft] = useState(minutes);

  const confirm = (): void => {
    if (draft !== null) {
      onMinutesChange(draft);
    }

    onClose();
  };

  return (
    <DialogWindow
      open={open}
      onClose={onClose}
      title={label}
      note={draft === null ? triggerLabel : writtenAt(locale, draft)}
      className="burni-time-picker__dialog"
      scrimStyle={styles.scrim}
      surfaceStyle={styles.dialog}
      initialFocusEl={() => {
        return faceRef.current;
      }}
      finalFocusEl={() => {
        return triggerRef.current;
      }}
      footer={(
        <>
          <Button size="sm" onClick={onClose}>{cancelLabel}</Button>
          <Button
            size="sm"
            variant="primary"
            onClick={confirm}
          >
            {doneLabel}
          </Button>
        </>
      )}
    >
      <TimeDial
        {...dial}
        faceRef={faceRef}
        minutes={draft}
        onMinutesChange={setDraft}
        locale={locale}
      />
    </DialogWindow>
  );
};
