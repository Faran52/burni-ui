import {
  part,
  reset,
  toastStyles as styles,
} from '@linteljs/ui';
import { normalizeProps, useMachine } from '@zag-js/react';
import * as toast from '@zag-js/toast';

import { machinePart } from '@utils/propsUtils.ts';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import { Icon } from '@internal';

import { ToastIcon } from './ToastIcon.tsx';

import type { StyleArg } from '@linteljs/ui';
import type { FC } from 'react';
import type { ToastPosition, ToastTone } from '../ToastProvider.tsx';

export interface ToastStackProps {
  readonly service: toast.GroupService;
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

// Zag's vocabulary is not this kit's: it says `warning` where the kit says `warn`.
const TONE: Readonly<Record<string, ToastTone>> = {
  success: 'success',
  warning: 'warn',
  error: 'error',
};

const tone = (type: string): ToastTone => {
  return TONE[type] ?? 'info';
};

export const ToastStack: FC<ToastStackProps> = ({ service, position }) => {
  const api = toast.group.connect(service, normalizeProps);

  return (
    <div
      {...machinePart(api.getGroupProps(), 'lnt-toast-stack', styles.stack)}
      data-position={position}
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
  const type = tone(api.type);

  return (
    <div
      {...machinePart(
        api.getRootProps(),
        'lnt-toast',
        styles.toast,
        TONE_TINT[type],
        flat && styles.toastFlat,
      )}
      data-tone={type}
    >
      {/* The machine's own live-region pair: what is announced is the text, never the markup. */}
      <span {...api.getGhostBeforeProps()} />
      <span {...part('lnt-toast__icon', styles.icon, TONE_ICON[type])}>
        <ToastIcon tone={type} />
      </span>
      <div {...part('lnt-toast__body', styles.body)}>
        <span {...machinePart(api.getTitleProps(), 'lnt-toast__text', styles.text)}>
          {api.title}
        </span>
        {api.description !== undefined && (
          <span {...machinePart(api.getDescriptionProps(), 'lnt-toast__detail', styles.detail)}>
            {api.description}
          </span>
        )}
        {item.action !== undefined && (
          <button
            {...machinePart(
              api.getActionTriggerProps(),
              'lnt-toast__action',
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
          'lnt-toast__close',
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
