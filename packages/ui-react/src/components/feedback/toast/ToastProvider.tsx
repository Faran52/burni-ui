import {
  dismissToast,
  pushToast,
  type ToastPosition,
  type ToastRequest,
  toastShelf,
  type ToastTone,
} from '@burni-ui/design';
import { invariant } from 'es-toolkit';
import {
  createContext,
  type FC,
  type ReactNode,
  use,
  useMemo,
} from 'react';

import { ToastStack } from './partials/ToastStack.tsx';

export interface ToastApi {
  readonly push: (request: ToastRequest) => void;
  readonly dismiss: (id?: string) => void;
}

export interface ToastProviderProps {
  readonly children: ReactNode;
  readonly position?: ToastPosition | undefined;
  // Past this the oldest leaves to make room, rather than the stack growing off the screen.
  readonly max?: number | undefined;
  readonly closeLabel?: string | undefined;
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
  closeLabel,
}) => {
  // Rebuilt when the placement changes: the store reads it once, at creation.
  const shelf = useMemo(() => {
    return toastShelf(position);
  }, [position]);

  const api = useMemo<ToastApi>(() => {
    const toastApi: ToastApi = {
      push: (request) => {
        pushToast(shelf, request, max);
      },
      dismiss: (toastId) => {
        dismissToast(shelf, toastId);
      },
    };

    return toastApi;
  }, [max, shelf]);

  return (
    <ToastContext value={api}>
      {children}
      <ToastStack
        key={position}
        store={shelf.store}
        position={position}
        closeLabel={closeLabel}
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
