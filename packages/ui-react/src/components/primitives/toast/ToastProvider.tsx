import { leave } from '@linteljs/tokens';
import { toastPlacement, toastType } from '@linteljs/ui';
import * as toast from '@zag-js/toast';
import { invariant } from 'es-toolkit';
import {
  createContext,
  use,
  useMemo,
} from 'react';

import { ToastStack } from './partials/ToastStack.tsx';

import type { ToastPosition, ToastTone } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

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

export type {
  ToastPosition,
  ToastTone,
};

const DISMISS_MS = 4000;

const ToastContext = createContext<ToastApi | null>(null);

export const ToastProvider: FC<ToastProviderProps> = ({
  children,
  position = 'top-end',
  max = 5,
}) => {
  // Rebuilt when the placement changes: the store reads it once, at creation.
  const store = useMemo(() => {
    return toast.createStore({
      placement: toastPlacement(position),
      max,
      duration: DISMISS_MS,
      // Held in the DOM for exactly the leave, or the exit is cut off before it lands.
      removeDelay: leave.duration * 1000,
      // The gesture the hand-rolled version could not express: a toast carrying an Undo used to
      // expire at four seconds whether or not the pointer was on it.
      pauseOnPageIdle: true,
    });
  }, [max, position]);

  const api = useMemo<ToastApi>(() => {
    return {
      push: (request) => {
        store.create({
          title: request.text,
          description: request.detail,
          type: toastType(request.tone ?? 'info'),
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
      <ToastStack
        key={position}
        store={store}
        position={position}
      />
    </ToastContext>
  );
};

export const useOptionalToast = (): ToastApi | null => {
  return use(ToastContext);
};

export const useToast = (): ToastApi => {
  const api = use(ToastContext);

  invariant(api !== null, 'useToast must be called inside a <ToastProvider>.');

  return api;
};
