import {
  part,
  reset,
  toastStyles as styles,
  toastTone,
} from '@linteljs/design';
import { normalizeProps } from '@zag-js/react';
import * as toast from '@zag-js/toast';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import { Icon } from '@internal';

import { ToastIcon } from './ToastIcon.tsx';

import type {
  StyleArg,
  ToastPosition,
  ToastTone,
} from '@linteljs/design';
import type { FC } from 'react';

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

  return (
    <div
      {...machinePart(api.getGroupProps(), 'ljd-toast-stack', styles.stack)}
      data-position={position}
      // Zag 1.44 turns start and end into a side itself, then writes insets that assume ltr here.
      dir="ltr"
    >
      {api.getToasts().map((item, index) => {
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

  return (
    <div
      {...machinePart(
        api.getRootProps(),
        'ljd-toast',
        styles.toast,
        TONE_TINT[type],
        flat && styles.toastFlat,
      )}
      data-tone={type}
    >
      {/* The machine's own live-region pair: what is announced is the text, never the markup. */}
      <span {...api.getGhostBeforeProps()} />
      <span {...part('ljd-toast__icon', styles.icon, TONE_ICON[type])}>
        <ToastIcon tone={type} />
      </span>
      <div {...part('ljd-toast__body', styles.body)}>
        <span {...machinePart(api.getTitleProps(), 'ljd-toast__text', styles.text)}>
          {api.title}
        </span>
        {api.description !== undefined && (
          <span {...machinePart(api.getDescriptionProps(), 'ljd-toast__detail', styles.detail)}>
            {api.description}
          </span>
        )}
        {item.action !== undefined && (
          <button
            {...machinePart(
              api.getActionTriggerProps(),
              'ljd-toast__action',
              reset.bareButton,
              reset.focusRing,
              styles.action,
            )}
          >
            {item.action.label}
          </button>
        )}
      </div>
      <button
        {...machinePart(
          api.getCloseTriggerProps(),
          'ljd-toast__close',
          reset.bareButton,
          reset.focusRing,
          styles.close,
        )}
      >
        <Icon name="close" size={13} />
      </button>
      <span {...api.getGhostAfterProps()} />
    </div>
  );
};
