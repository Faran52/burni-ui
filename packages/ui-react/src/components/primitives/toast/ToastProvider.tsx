import { pushToast, toastStore } from '@linteljs/design';
import { invariant } from 'es-toolkit';
import {
  createContext,
  use,
  useMemo,
} from 'react';

import { ToastStack } from './partials/ToastStack.tsx';

import type {
  ToastPosition,
  ToastRequest,
  ToastTone,
} from '@linteljs/design';
import type { FC, ReactNode } from 'react';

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
  ToastRequest,
  ToastTone,
};

const ToastContext = createContext<ToastApi | null>(null);

export const ToastProvider: FC<ToastProviderProps> = ({
  children,
  position = 'top-end',
  max = 5,
}) => {
  // Rebuilt when the placement changes: the store reads it once, at creation.
  const store = useMemo(() => {
    return toastStore(position, max);
  }, [max, position]);

  const api = useMemo<ToastApi>(() => {
    return {
      push: (request) => {
        pushToast(store, request);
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
