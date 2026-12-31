import {
  dataAttr,
  part,
  reset,
  type StyleArg,
  toastMarker,
  type ToastPosition,
  toastStyles as styles,
  type ToastTone,
  toastTone,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as toast from '@zag-js/toast';
import { type FC, useId } from 'react';

import { useMaterialTier } from '../../../layout/material/Material.tsx';
import { useSwipeAway } from '../hooks/useSwipeAway.ts';

import { ToastIcon } from './ToastIcon.tsx';

export interface ToastStackProps {
  readonly store: toast.Store;
  readonly position: ToastPosition;
  readonly closeLabel: string | undefined;
}

// What the store has already filled in, which Zag's own `getToasts` types as optional.
interface HeldToast extends toast.Props {
  readonly id: string;
  readonly type: toast.Type;
  readonly duration: number;
  readonly removeDelay: number;
}

interface ToastRowProps {
  readonly toast: HeldToast;
  readonly index: number;
  readonly parent: toast.GroupService;
  readonly closeLabel: string | undefined;
}

// Keyed in the kit's vocabulary, so the mapping off Zag's happens once, at `tone`.
const TONE_TINT: Readonly<Record<ToastTone, StyleArg>> = {
  info: undefined,
  success: styles.toneSuccess,
  warn: styles.toneWarn,
  error: styles.toneError,
};

const TONE_ICON: Readonly<Record<ToastTone, StyleArg>> = {
  info: undefined,
  success: styles.iconToneSuccess,
  warn: styles.iconToneWarn,
  error: styles.iconToneError,
};

export const ToastStack: FC<ToastStackProps> = ({
  store,
  position,
  closeLabel,
}) => {
  const id = useId();
  const service = useMachine(toast.group.machine, {
    id,
    store,
  });
  const api = toast.group.connect(service, normalizeProps);

  const groupProps = machinePart(
    api.getGroupProps(),
    'burni-toast-stack',
    reset.focusRing,
    styles.stack,
  );

  return (
    <div
      {...groupProps}
      data-position={position}
    >
      {service.context
        .get('toasts')
        .map((item, index) => {
          return (
            <ToastRow
              key={item.id}
              toast={item}
              index={index}
              parent={service}
              closeLabel={closeLabel}
            />
          );
        })}
    </div>
  );
};

const ToastRow: FC<ToastRowProps> = ({
  toast: item,
  index,
  parent,
  closeLabel,
}) => {
  const service = useMachine(toast.machine, {
    ...item,
    index,
    parent,
    translations: { closeTriggerLabel: closeLabel },
  });
  const api = toast.connect(service, normalizeProps);
  const flat = useMaterialTier() === 'flat';
  const type = toastTone(api.type);
  const { swiping, ...handlers } = useSwipeAway(api.dismiss);
  const bend = useBend();

  const rootProps = machinePart(
    api.getRootProps(),
    'burni-toast',
    reset.focusRing,
    toastMarker,
    styles.toast,
    TONE_TINT[type],
    flat && styles.toastFlat,
  );
  const titleProps = machinePart(api.getTitleProps(), 'burni-toast__text', styles.text);
  const descriptionProps = machinePart(api.getDescriptionProps(), 'burni-toast__detail', styles.detail);
  const actionTriggerProps = machinePart(
    api.getActionTriggerProps(),
    'burni-toast__action',
    reset.bareButton,
    reset.focusRing,
    styles.action,
  );
  const closeTriggerProps = machinePart(
    api.getCloseTriggerProps(),
    'burni-toast__close',
    reset.bareButton,
    reset.focusRing,
    styles.close,
  );

  return (
    <div
      ref={bend}
      {...rootProps}
      {...handlers}
      data-swiping={dataAttr(swiping)}
      data-tone={type}
    >
      {/* The machine's own live-region pair: what is announced is the text, never the markup. */}
      <span {...api.getGhostBeforeProps()} />
      <span {...part('burni-toast__icon', styles.icon, TONE_ICON[type])}>
        <ToastIcon tone={type} />
      </span>
      <div {...part('burni-toast__body', styles.body)}>
        <span {...titleProps}>
          {api.title}
        </span>
        {api.description !== undefined && (
          <span {...descriptionProps}>
            {api.description}
          </span>
        )}
        {item.action !== undefined && (
          <button
            type="button"
            {...actionTriggerProps}
          >
            {item.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        {...closeTriggerProps}
      >
        <Icon name="close" size={13} />
      </button>
      <span {...api.getGhostAfterProps()} />
    </div>
  );
};
