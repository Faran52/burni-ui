import * as stylex from '@stylexjs/stylex';

// The panel's own size plus the gap it keeps, so nothing of it is left on the screen.
const slideIn = stylex.keyframes({
  from: {
    translate: 'var(--drawer-away)',
  },
  to: {
    translate: '0 0',
  },
});

const slideOut = stylex.keyframes({
  from: {
    translate: '0 0',
  },
  to: {
    translate: 'var(--drawer-away)',
  },
});

export const styles = stylex.create({
  // Beside the panel and not around it: a fading ancestor would take the panel's glass with it.
  scrim: {
    position: 'fixed',
    inset: 0,
    zIndex: 60,
    backgroundColor: 'var(--scrim)',
    opacity: {
      'default': 'calc(1 - var(--drawer-swipe-progress, 0))',
      '@starting-style': 0,
    },
    // A transition, since Zag 1.50 turns the scrim's animations off for good after one swipe.
    transitionProperty: {
      'default': 'opacity',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionDuration: {
      'default': 'var(--motion-rise)',
      ':is([data-swiping])': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  scrimLeaving: {
    opacity: 0,
    transitionDuration: 'var(--motion-leave)',
  },
  positioner: {
    position: 'fixed',
    inset: 0,
    zIndex: 60,
    padding: '8px',
  },
  // `display` only while open, so the UA rule behind `hidden` still hides it.
  positionerOpen: {
    display: 'flex',
  },
  start: {
    justifyContent: 'flex-start',
  },
  end: {
    justifyContent: 'flex-end',
  },
  top: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  bottom: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  root: {
    '--drawer-away': {
      'default': 'calc(100% + 16px) 0',
      ':is([data-swipe-direction="left"])': 'calc(-100% - 16px) 0',
      ':is([data-swipe-direction="up"])': '0 calc(-100% - 16px)',
      ':is([data-swipe-direction="down"])': '0 calc(100% + 16px)',
    },
    'display': 'flex',
    'flexDirection': 'column',
    'width': 'min(440px, 100%)',
    'maxHeight': '100%',
    'outlineWidth': 0,
    'outlineStyle': 'none',
    'borderRadius': 'var(--radius-xl)',
    // The way back after a swipe that was let go too soon. The machine stops it under the finger.
    'transitionProperty': {
      'default': 'transform',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    'transitionDuration': 'var(--motion-pop)',
    'transitionTimingFunction': 'var(--motion-pop-ease)',
  },
  sm: {
    width: 'min(360px, 100%)',
  },
  lg: {
    width: 'min(640px, 100%)',
  },
  // As tall as its content, and never so tall that the page behind it is out of sight.
  sheet: {
    maxHeight: '85%',
  },
  arriving: {
    animationName: {
      'default': slideIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-rise)',
    animationTimingFunction: 'var(--motion-ease)',
  },
  leaving: {
    animationName: {
      'default': slideOut,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-leave)',
    animationTimingFunction: {
      'default': 'var(--motion-leave-ease)',
      ':is([data-swiping])': 'var(--motion-toggle-ease)',
    },
    animationFillMode: 'forwards',
  },
  head: {
    position: 'relative',
    flexShrink: 0,
  },
  grip: {
    position: 'absolute',
    insetBlockStart: '6px',
    insetInlineStart: 'calc(50% - 18px)',
    width: '36px',
    height: '4px',
    backgroundColor: 'color-mix(in oklab, var(--foreground) 28%, transparent)',
    borderRadius: '999px',
  },
  body: {
    paddingBottom: '20px',
  },
  foot: {
    flexShrink: 0,
  },
});
