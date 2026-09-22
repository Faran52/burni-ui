import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  /*
   * One direction for both edges. The newest toast is the one nearest the edge the stack is
   * anchored to, and which end of the list that is comes from the list, not from reversing the
   * column: a reversed column paints in the opposite order to the DOM, so a screen reader reads
   * the stack backwards.
   */
  stack: {
    position: 'fixed',
    zIndex: 70,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '14px',
    pointerEvents: 'none',
  },
  top: {
    top: '0',
  },
  bottom: {
    bottom: '0',
  },
  start: {
    insetInlineStart: '0',
    alignItems: 'flex-start',
  },
  end: {
    insetInlineEnd: '0',
    alignItems: 'flex-end',
  },
  center: {
    insetInline: '0',
    alignItems: 'center',
  },
  toast: {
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
    backgroundColor: 'color-mix(in oklab, var(--lnt-toast-tint, var(--card)) 62%, transparent)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-sheet)',
    backdropFilter: 'blur(22px) saturate(190%)',
  },
  toastFlat: {
    backgroundColor: 'var(--lnt-toast-tint, var(--popover))',
    boxShadow: 'inset 0 0 0 1px var(--raised), 0 10px 30px rgb(0 0 0 / .34)',
    backdropFilter: 'none',
  },
  toneSuccess: {
    '--lnt-toast-tint': 'color-mix(in oklab, var(--ok) 26%, var(--card))',
  },
  toneWarn: {
    '--lnt-toast-tint': 'color-mix(in oklab, var(--warn) 26%, var(--card))',
  },
  toneError: {
    '--lnt-toast-tint': 'color-mix(in oklab, var(--destructive) 26%, var(--card))',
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
    color: 'var(--primary)',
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
