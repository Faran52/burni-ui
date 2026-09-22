import { invariant } from 'es-toolkit';
import {
  createContext,
  use,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ToastStack } from './partials/ToastStack.tsx';

import type { FC, ReactNode } from 'react';

export type ToastTone = 'info' | 'success' | 'warn' | 'error';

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

export interface ActiveToast extends ToastRequest {
  readonly id: number;
  readonly tone: ToastTone;
  // Resolved on the way in, because the row is what has to honour it.
  readonly duration: number;
}

export interface ToastApi {
  readonly push: (request: ToastRequest) => void;
  readonly dismiss: (id: number) => void;
}

export interface ToastProviderProps {
  readonly children: ReactNode;
  readonly position?: ToastPosition | undefined;
}

const DISMISS_MS = 4000;

const ToastContext = createContext<ToastApi | null>(null);

export const ToastProvider: FC<ToastProviderProps> = ({ children, position = 'top-end' }) => {
  const [toasts, setToasts] = useState<readonly ActiveToast[]>([]);
  const nextIdRef = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => {
      return current.filter((toast) => {
        return toast.id !== id;
      });
    });
  }, []);

  /*
   * No timer here. The provider owns the list and the row owns how a toast leaves, and a toast
   * that expired used to be dropped from state directly: React unmounted the row, so the exit
   * never ran and only the close button was ever animated. One exit path, and the duration
   * travels with the toast to the row that has to honour it.
   */
  const push = useCallback((request: ToastRequest) => {
    const id = nextIdRef.current;

    nextIdRef.current += 1;
    setToasts((current) => {
      return [...current, {
        ...request,
        id,
        tone: request.tone ?? 'info',
        duration: request.duration ?? DISMISS_MS,
      }];
    });
  }, []);

  const api = useMemo<ToastApi>(() => {
    return {
      push,
      dismiss,
    };
  }, [dismiss, push]);

  return (
    <ToastContext value={api}>
      {children}
      <ToastStack
        toasts={toasts}
        position={position}
        onDismiss={dismiss}
      />
    </ToastContext>
  );
};

export const useToast = (): ToastApi => {
  const api = use(ToastContext);

  invariant(api !== null, 'useToast must be called inside a <ToastProvider>.');

  return api;
};
