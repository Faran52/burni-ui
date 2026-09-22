import { useMachine } from '@zag-js/react';
import * as toast from '@zag-js/toast';
import { invariant } from 'es-toolkit';
import {
  createContext,
  use,
  useId,
  useMemo,
  useState,
} from 'react';

import { ToastStack } from './partials/ToastStack.tsx';

import type { Tone } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export type ToastTone = Extract<Tone, 'info'
  | 'success'
  | 'warn'
  | 'error'>;

export type ToastPosition
  = | 'top-start' | 'top-center' | 'top-end'
    | 'bottom-start' | 'bottom-center' | 'bottom-end';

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

export interface ToastApi {
  readonly push: (request: ToastRequest) => void;
  readonly dismiss: (id?: string) => void;
}

export interface ToastProviderProps {
  readonly children: ReactNode;
  readonly position?: ToastPosition | undefined;
  // Past this the oldest leaves to make room, rather than the stack growing off the screen.
  readonly max?: number | undefined;
}

const DISMISS_MS = 4000;

// Zag's own `warning`, and its centre placements carry no suffix.
const TYPE: Readonly<Record<ToastTone, string>> = {
  info: 'info',
  success: 'success',
  warn: 'warning',
  error: 'error',
};

const PLACEMENT = {
  'top-start': 'top-start',
  'top-center': 'top',
  'top-end': 'top-end',
  'bottom-start': 'bottom-start',
  'bottom-center': 'bottom',
  'bottom-end': 'bottom-end',
} as const;

const ToastContext = createContext<ToastApi | null>(null);

export const ToastProvider: FC<ToastProviderProps> = ({
  children,
  position = 'top-end',
  max = 5,
}) => {
  const id = useId();
  const [store] = useState(() => {
    return toast.createStore({
      placement: PLACEMENT[position],
      max,
      duration: DISMISS_MS,
      // The gesture the hand-rolled version could not express: a toast carrying an Undo used to
      // expire at four seconds whether or not the pointer was on it.
      pauseOnPageIdle: true,
    });
  });

  const service = useMachine(toast.group.machine, {
    id,
    store,
  });

  const api = useMemo<ToastApi>(() => {
    return {
      push: (request) => {
        store.create({
          title: request.text,
          description: request.detail,
          type: TYPE[request.tone ?? 'info'],
          duration: request.duration,
          action: request.action === undefined
            ? undefined
            : {
                label: request.action,
                onClick: request.onAction ?? (() => {
                  return undefined;
                }),
              },
        });
      },
      dismiss: (toastId) => {
        store.dismiss(toastId);
      },
    };
  }, [store]);

  return (
    <ToastContext value={api}>
      {children}
      <ToastStack service={service} position={position} />
    </ToastContext>
  );
};

export const useToast = (): ToastApi => {
  const api = use(ToastContext);

  invariant(api !== null, 'useToast must be called inside a <ToastProvider>.');

  return api;
};
