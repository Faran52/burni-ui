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
