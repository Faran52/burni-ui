import {
  cx,
  flipRows,
  prefersReducedMotion,
  reset,
  toastIn,
  toastOut,
  toastStyles as styles,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import { Icon } from '@internal';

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

const TONE_TINT = {
  info: undefined,
  success: styles.toneSuccess,
  warn: styles.toneWarn,
  error: styles.toneError,
};

const TONE_ICON = {
  info: undefined,
  success: styles.iconToneSuccess,
  warn: styles.iconToneWarn,
  error: styles.iconToneError,
};

/**
 * Six positions, two axes: which edge, which inline side. Left for TypeScript to infer rather
 * than annotated as Record<ToastPosition, ...>: StyleX gives styles.top and styles.bottom
 * distinct structural types, so a shared annotation would reject half the table.
 */
const POSITION_EDGE = {
  'top-start': styles.top,
  'top-center': styles.top,
  'top-end': styles.top,
  'bottom-start': styles.bottom,
  'bottom-center': styles.bottom,
  'bottom-end': styles.bottom,
};

const POSITION_SIDE = {
  'top-start': styles.start,
  'top-center': styles.center,
  'top-end': styles.end,
  'bottom-start': styles.start,
  'bottom-center': styles.center,
  'bottom-end': styles.end,
};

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

  const stackRef = useRef<HTMLDivElement>(null);

  /*
   * The gap a dismissed toast leaves is closed by FLIP, not by a jump, and an arriving one pushes
   * the rest along the same way. A stack that reflows instantly claims the toast went somewhere.
   */
  /*
   * A layout effect, not an effect. `useEffect` runs after the browser has painted, so the row is
   * drawn once at its new position before the inverse transform lands and then jumps back to
   * animate from it. That one frame is the stutter. FLIP has to measure and invert between the
   * commit and the paint, which is the whole reason this hook exists.
   */
  useLayoutEffect(() => {
    flipRows(stackRef.current);
  }, [toasts]);

  const stackProps = stylex.props(styles.stack, POSITION_EDGE[position], POSITION_SIDE[position]);

  /*
   * Newest nearest the edge, so the older ones are pushed away from it. Anchored at the bottom
   * the list already reads that way; anchored at the top it has to be turned around, or a new
   * toast appears below everything that is already there and nothing moves.
   */
  const ordered = position.startsWith('top') ? [...toasts].reverse() : toasts;
  const srProps = stylex.props(reset.srOnly);

  return (
    <>
      <div
        ref={stackRef}
        {...stackProps}
        className={cx('lnt-toast-stack', stackProps.className)}
        data-position={position}
      >
        {ordered.map((toast) => {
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
      <div role="status" aria-live="polite" {...srProps} className={cx('lnt-sr', srProps.className)}>
        {announce(polite.at(-1))}
      </div>
      <div role="alert" aria-live="assertive" {...srProps} className={cx('lnt-sr', srProps.className)}>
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

    toastIn(rowRef.current, fromEdge);
  }, [fromEdge]);

  const leave = useCallback(() => {
    if (rowRef.current === null || prefersReducedMotion()) {
      onDismiss(toast.id);

      return;
    }

    // The exit is a transform, and `.finished` never resolves for one, so the unmount is a
    // guarded timeout of the length the animation reports rather than a promise.
    window.setTimeout(() => {
      onDismiss(toast.id);
    }, toastOut(rowRef.current, fromEdge));
  }, [fromEdge, onDismiss, toast.id]);

  // Its own lifetime, so an expiry and a close leave the same way.
  useEffect(() => {
    const timer = window.setTimeout(leave, toast.duration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [leave, toast.duration]);

  const flat = useMaterialTier() === 'flat';
  const toastProps = stylex.props(styles.toast, TONE_TINT[toast.tone], flat && styles.toastFlat);
  const iconWrapProps = stylex.props(styles.icon, TONE_ICON[toast.tone]);
  const bodyProps = stylex.props(styles.body);
  const textProps = stylex.props(styles.text);
  const detailProps = stylex.props(styles.detail);
  const actionProps = stylex.props(reset.bareButton, reset.focusRing, styles.action);
  const closeProps = stylex.props(reset.bareButton, reset.focusRing, styles.close);

  return (
    <div
      ref={rowRef}
      {...toastProps}
      className={cx('lnt-toast', toastProps.className)}
      data-tone={toast.tone}
    >
      <span {...iconWrapProps} className={cx('lnt-toast__icon', iconWrapProps.className)}>
        <ToastIcon tone={toast.tone} />
      </span>
      <div {...bodyProps} className={cx('lnt-toast__body', bodyProps.className)}>
        <span {...textProps} className={cx('lnt-toast__text', textProps.className)}>
          {toast.text}
        </span>
        {toast.detail !== undefined && (
          <span {...detailProps} className={cx('lnt-toast__detail', detailProps.className)}>
            {toast.detail}
          </span>
        )}
        {toast.action !== undefined && (
          <button
            type="button"
            {...actionProps}
            className={cx('lnt-toast__action', actionProps.className)}
            onClick={() => {
              toast.onAction?.();
              leave();
            }}
          >
            {toast.action}
          </button>
        )}
      </div>
      <button
        type="button"
        {...closeProps}
        className={cx('lnt-toast__close', closeProps.className)}
        aria-label="Dismiss"
        onClick={leave}
      >
        <Icon name="close" size={13} />
      </button>
    </div>
  );
};
