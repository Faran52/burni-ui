import { leave } from '@linteljs/design-tokens';
import * as toast from '@zag-js/toast';
import { noop } from 'es-toolkit';

import type { Tone } from '@types';

export type ToastTone = Extract<Tone, 'info'
  | 'success'
  | 'warn'
  | 'error'>;

export type ToastPosition
  = | 'top-start' | 'top-center' | 'top-end'
    | 'bottom-start' | 'bottom-center' | 'bottom-end';

// The kit says `top-center`, the machine says `top`. Named rather than widened to string, so a
// binding hands the machine a value it already accepts.
export type ToastPlacement
  = | 'top-start' | 'top' | 'top-end'
    | 'bottom-start' | 'bottom' | 'bottom-end';

export interface ToastRequest {
  readonly text: string;
  // Which agent, which folder, since when.
  readonly detail?: string | undefined;
  readonly tone?: ToastTone | undefined;
  // One button, and it undoes. A link elsewhere is a race the reader loses.
  readonly action?: string | undefined;
  readonly onAction?: (() => void)
    | undefined;
  readonly duration?: number | undefined;
}

// Zag's vocabulary is not this kit's: it says `warning` where the kit says `warn`, and its centre
// placements carry no suffix. A cast across that gap is what once left warn toasts with no icon.
const TYPE: Readonly<Record<ToastTone, string>> = {
  info: 'info',
  success: 'success',
  warn: 'warning',
  error: 'error',
};

const PLACEMENT: Readonly<Record<ToastPosition, ToastPlacement>> = {
  'top-start': 'top-start',
  'top-center': 'top',
  'top-end': 'top-end',
  'bottom-start': 'bottom-start',
  'bottom-center': 'bottom',
  'bottom-end': 'bottom-end',
};

const TONE: Readonly<Record<string, ToastTone>> = {
  success: 'success',
  warning: 'warn',
  error: 'error',
};

export const toastType = (tone: ToastTone): string => {
  return TYPE[tone];
};

export const toastPlacement = (position: ToastPosition): ToastPlacement => {
  return PLACEMENT[position];
};

export const toastTone = (type: string): ToastTone => {
  return TONE[type] ?? 'info';
};

const DISMISS_MS = 4000;
const MS_PER_SECOND = 1000;

// The store every binding renders: vanilla Zag, so the kit's defaults are stated once.
export const toastStore = (position: ToastPosition, max: number): toast.Store => {
  return toast.createStore({
    placement: toastPlacement(position),
    max,
    duration: DISMISS_MS,
    // Held in the DOM for exactly the leave, or the exit is cut off before it lands.
    removeDelay: leave.duration * MS_PER_SECOND,
    // The gesture the hand-rolled version could not express: a toast carrying an Undo used to
    // expire at four seconds whether or not the pointer was on it.
    pauseOnPageIdle: true,
  });
};

export const pushToast = (store: toast.Store, request: ToastRequest): string => {
  return store.create({
    title: request.text,
    description: request.detail,
    type: toastType(request.tone ?? 'info'),
    duration: request.duration ?? DISMISS_MS,
    action: request.action === undefined
      ? undefined
      : {
          label: request.action,
          onClick: request.onAction ?? noop,
        },
  });
};
