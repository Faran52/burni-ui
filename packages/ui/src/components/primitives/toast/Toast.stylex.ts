import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  /**
   * One direction for both edges.
   * Placement, stacking and gap are the machine's, written inline off the store. This is only
   * what it does not own.
   */
  stack: {
    padding: '14px',
    pointerEvents: 'none',
  },
  // Zag places each toast absolutely and steps it through enter, stack and exit by these variables.
  toast: {
    translate: 'var(--x) var(--y)',
    scale: 'var(--scale)',
    height: 'var(--height)',
    opacity: 'var(--opacity)',
    willChange: 'translate, opacity, scale',
    transitionProperty: {
      'default': 'translate, scale, opacity, height',
      '@media (prefers-reduced-motion: reduce)': 'opacity',
    },
    transitionDuration: {
      'default': 'var(--motion-rise)',
      ':is([data-state="closed"])': 'var(--motion-leave)',
    },
    transitionTimingFunction: {
      'default': 'var(--motion-rise-ease)',
      ':is([data-state="closed"])': 'var(--motion-leave-ease)',
    },
    display: 'flex',
    gap: '9px',
    alignItems: 'flex-start',
    width: 'max-content',
    maxWidth: 'min(22rem, calc(100vw - 28px))',
    paddingTop: '10px',
    paddingRight: '10px',
    paddingBottom: '10px',
    paddingLeft: '12px',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground-2)',
    pointerEvents: 'auto',
    backgroundColor: 'color-mix(in oklab, var(--burni-toast-tint, var(--card)) 62%, transparent)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-sheet)',
    backdropFilter: 'blur(22px) saturate(190%)',
  },
  toastFlat: {
    backgroundColor: 'var(--burni-toast-tint, var(--popover))',
    boxShadow: 'inset 0 0 0 1px var(--raised), 0 10px 30px rgb(0 0 0 / .34)',
    backdropFilter: 'none',
  },
  toneSuccess: {
    '--burni-toast-tint': 'color-mix(in oklab, var(--ok) 26%, var(--card))',
  },
  toneWarn: {
    '--burni-toast-tint': 'color-mix(in oklab, var(--warn) 26%, var(--card))',
  },
  toneError: {
    '--burni-toast-tint': 'color-mix(in oklab, var(--destructive) 26%, var(--card))',
  },
  icon: {
    display: 'flex',
    flex: 'none',
    marginBlockStart: '1px',
    color: 'var(--faint)',
  },
  iconToneSuccess: {
    color: 'var(--ok)',
  },
  iconToneWarn: {
    color: 'var(--warn)',
  },
  iconToneError: {
    color: 'var(--destructive)',
  },
  body: {
    display: 'grid',
    flex: '1',
    gap: '2px',
    minWidth: '0',
  },
  text: {
    lineHeight: 1.45,
    color: 'var(--foreground)',
  },
  detail: {
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
  },
  action: {
    justifySelf: 'start',
    padding: '0',
    marginBlockStart: '4px',
    font: 'inherit',
    fontSize: 'var(--text-figure)',
    color: 'var(--primary-text)',
    cursor: 'pointer',
    borderRadius: 'var(--radius-xs)',
    textDecoration: {
      'default': 'none',
      ':hover': 'underline',
    },
    outlineOffset: '3px',
  },
  close: {
    display: 'flex',
    flex: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3px',
    marginTop: '-2px',
    marginRight: '-2px',
    marginBottom: '0',
    marginLeft: '0',
    cursor: 'pointer',
    borderRadius: 'var(--radius-sm)',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'rgb(255 255 255 / .08)',
    },
    outlineOffset: '1px',
  },
});
