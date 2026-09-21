import { leave as LEAVE, rise as RISE } from '@linteljs/tokens';
import { animate } from 'motion';
import { useEffect, useRef } from 'react';

import { prefersReducedMotion } from '@utils/motionUtils.ts';

import { Icon } from '@internal/icons/Icon.tsx';

import { ToastIcon } from './ToastIcon.tsx';

import type { FC } from 'react';
import type { ActiveToast, ToastPosition } from '../ToastProvider.tsx';

export interface ToastStackProps {
  readonly toasts: readonly ActiveToast[];
  readonly position: ToastPosition;
  readonly onDismiss: (id: number) => void;
}

interface ToastRowProps {
  readonly toast: ActiveToast;
  readonly position: ToastPosition;
  readonly onDismiss: (id: number) => void;
}

export const ToastStack: FC<ToastStackProps> = ({
  toasts,
  position,
  onDismiss,
}) => {
  const errors = toasts.filter((toast) => {
    return toast.tone === 'error';
  });
  const polite = toasts.filter((toast) => {
    return toast.tone !== 'error';
  });

  return (
    <>
      <div className="lnt-toast-stack" data-position={position}>
        {toasts.map((toast) => {
          return (
            <ToastRow
              key={toast.id}
              toast={toast}
              position={position}
              onDismiss={onDismiss}
            />
          );
        })}
      </div>

      {/* Mounted whether or not they hold anything. See the note in ToastProvider. */}
      <div role="status" aria-live="polite" className="lnt-sr">
        {announce(polite.at(-1))}
      </div>
      <div role="alert" aria-live="assertive" className="lnt-sr">
        {announce(errors.at(-1))}
      </div>
    </>
  );
};

/* What is announced is the text, never the markup: the label and its detail as one sentence. */
const announce = (toast: ActiveToast | undefined): string => {
  if (toast === undefined) {
    return '';
  }

  return toast.detail === undefined ? toast.text : `${toast.text}. ${toast.detail}`;
};

const ToastRow: FC<ToastRowProps> = ({
  toast,
  position,
  onDismiss,
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const fromEdge = position.startsWith('top') ? -14 : 14;

  useEffect(() => {
    if (rowRef.current === null || prefersReducedMotion()) {
      return;
    }

    animate(rowRef.current, {
      opacity: [0, 1],
      y: [fromEdge, 0],
      scale: [0.96, 1],
    }, RISE);
  }, [fromEdge]);

  const dismiss = (): void => {
    if (rowRef.current === null || prefersReducedMotion()) {
      onDismiss(toast.id);

      return;
    }

    animate(rowRef.current, {
      opacity: 0,
      y: fromEdge,
      scale: 0.97,
    }, LEAVE);
    window.setTimeout(() => {
      onDismiss(toast.id);
    }, LEAVE.duration * 1000);
  };

  return (
    <div ref={rowRef} className="lnt-toast" data-tone={toast.tone}>
      <span className="lnt-toast__icon">
        <ToastIcon tone={toast.tone} />
      </span>
      <div className="lnt-toast__body">
        <span className="lnt-toast__text">{toast.text}</span>
        {toast.detail !== undefined && (
          <span className="lnt-toast__detail">{toast.detail}</span>
        )}
        {toast.action !== undefined && (
          <button
            type="button"
            className="lnt-toast__action"
            onClick={() => {
              toast.onAction?.();
              dismiss();
            }}
          >
            {toast.action}
          </button>
        )}
      </div>
      <button
        type="button"
        className="lnt-toast__close"
        aria-label="Dismiss"
        onClick={dismiss}
      >
        <Icon name="close" />
      </button>
    </div>
  );
};
