import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import {
  part,
  reset,
  type StyleArg,
  type ToastPosition,
  toastStyles as styles,
  type ToastTone,
  toastTone,
} from '@linteljs/design';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as toast from '@zag-js/toast';
import { type FC, useId } from 'react';

import { useMaterialTier } from '../../material/Material.tsx';

import { ToastIcon } from './ToastIcon.tsx';

export interface ToastStackProps {
  readonly store: toast.Store;
  readonly position: ToastPosition;
}

interface ToastRowProps {
  readonly toast: toast.Props;
  readonly index: number;
  readonly parent: toast.GroupService;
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

export const ToastStack: FC<ToastStackProps> = ({ store, position }) => {
  const id = useId();
  const service = useMachine(toast.group.machine, {
    id,
    store,
  });
  const api = toast.group.connect(service, normalizeProps);

  const groupProps = machinePart(api.getGroupProps(), 'ljd-toast-stack', styles.stack);

  return (
    <div
      {...groupProps}
      data-position={position}
      // Zag 1.49 turns start and end into a side itself, then writes insets that assume ltr here.
      dir="ltr"
    >
      {api
        .getToasts()
        .map((item, index) => {
          return (
            <ToastRow
              key={item.id}
              toast={item}
              index={index}
              parent={service}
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
}) => {
  // The store sets both on create, and the published Options type makes them optional, so under
  // exactOptionalPropertyTypes they have to be stated rather than spread.
  const service = useMachine(toast.machine, {
    ...item,
    id: item.id ?? String(index),
    type: item.type ?? 'info',
    duration: item.duration ?? parent.prop('store').attrs.duration,
    removeDelay: item.removeDelay ?? parent.prop('store').attrs.removeDelay,
    index,
    parent,
  });
  const api = toast.connect(service, normalizeProps);
  const flat = useMaterialTier() === 'flat';
  const type = toastTone(api.type);

  const rootProps = machinePart(
    api.getRootProps(),
    'ljd-toast',
    styles.toast,
    TONE_TINT[type],
    flat && styles.toastFlat,
  );
  const titleProps = machinePart(api.getTitleProps(), 'ljd-toast__text', styles.text);
  const descriptionProps = machinePart(api.getDescriptionProps(), 'ljd-toast__detail', styles.detail);
  const actionTriggerProps = machinePart(
    api.getActionTriggerProps(),
    'ljd-toast__action',
    reset.bareButton,
    reset.focusRing,
    styles.action,
  );
  const closeTriggerProps = machinePart(
    api.getCloseTriggerProps(),
    'ljd-toast__close',
    reset.bareButton,
    reset.focusRing,
    styles.close,
  );

  return (
    <div
      {...rootProps}
      data-tone={type}
    >
      {/* The machine's own live-region pair: what is announced is the text, never the markup. */}
      <span {...api.getGhostBeforeProps()} />
      <span {...part('ljd-toast__icon', styles.icon, TONE_ICON[type])}>
        <ToastIcon tone={type} />
      </span>
      <div {...part('ljd-toast__body', styles.body)}>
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
