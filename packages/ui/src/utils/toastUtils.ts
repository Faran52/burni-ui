import { leave } from '@burni-ui/tokens';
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

export interface ToastShelf {
  readonly store: toast.Store;
  // Oldest first, without the ones already on their way out, and whether each is drawn yet.
  readonly staying: Map<string, boolean>;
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

// Vanilla Zag, so the kit's defaults are stated once for every binding.
export const toastShelf = (position: ToastPosition): ToastShelf => {
  const store = toast.createStore({
    placement: toastPlacement(position),
    // Zag 1.49 keeps the newest waiting once it is full, where the kit lets the oldest go.
    max: Number.POSITIVE_INFINITY,
    duration: DISMISS_MS,
    // Held in the DOM for exactly the leave, or the exit is cut off before it lands.
    removeDelay: leave.duration * MS_PER_SECOND,
  });

  const shelf: ToastShelf = {
    store,
    staying: new Map(),
  };

  return shelf;
};

// Every toast, when no id says which.
export const dismissToast = ({ store, staying }: ToastShelf, id?: string): void => {
  const leaving = id === undefined ? Array.from(staying.keys()) : [id];

  leaving
    .forEach((toastId) => {
      const drawn = staying.get(toastId);

      staying.delete(toastId);

      // Zag 1.49 never hears a dismissal that comes before the toast is drawn, and would keep it.
      if (drawn === false) {
        store.remove(toastId);
      }
      else {
        store.dismiss(toastId);
      }
    });
};

export const pushToast = (
  shelf: ToastShelf,
  request: ToastRequest,
  max: number,
): string => {
  const { store, staying } = shelf;
  const id = store.create({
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
    onStatusChange: ({ status }) => {
      if (status === 'dismissing') {
        staying.delete(id);
      }
      else if (staying.has(id)) {
        staying.set(id, true);
      }
    },
  });

  staying.set(id, false);

  const surplus = Math.max(staying.size - max, 0);
  const oldestFirst = Array.from(staying.keys());

  oldestFirst
    .slice(0, surplus)
    .forEach((oldest) => {
      dismissToast(shelf, oldest);
    });

  return id;
};
