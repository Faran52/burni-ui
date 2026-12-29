import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Every layer is level with the dialogs and drawn after them, so a tour can point into one.
  scrim: {
    zIndex: 60,
    // An open dialog takes the pointer from the whole page.
    pointerEvents: 'auto',
    backgroundColor: 'var(--scrim)',
    transitionTimingFunction: 'var(--motion-rise-ease)',
    transitionDuration: 'var(--motion-rise)',
    transitionProperty: {
      'default': 'clip-path',
      ':is([data-instant])': 'none',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  spotlight: {
    zIndex: 60,
    boxShadow: '0 0 0 2px var(--ring)',
    transitionTimingFunction: 'var(--motion-rise-ease)',
    transitionDuration: 'var(--motion-rise)',
    transitionProperty: {
      'default': 'left, top, width, height',
      ':is([data-instant])': 'none',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  positioner: {
    // The machine adds its own two layers to this.
    '--tour-z-index': '58',
    'zIndex': 60,
    'transitionTimingFunction': 'var(--motion-rise-ease)',
    'transitionDuration': 'var(--motion-rise)',
    'transitionProperty': {
      'default': 'transform',
      ':is([data-instant])': 'none',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  centred: {
    position: 'fixed',
    inset: 0,
    display: 'grid',
    placeItems: 'center',
  },
  root: {
    pointerEvents: 'auto',
    display: 'grid',
    gap: '6px',
    width: 'min(320px, calc(100vw - 24px))',
    padding: '14px',
    borderRadius: 'var(--radius-xl)',
  },
  title: {
    margin: 0,
    fontSize: 'var(--text-ui)',
    fontWeight: 500,
    color: 'var(--foreground)',
  },
  detail: {
    fontSize: 'var(--text-body)',
    lineHeight: 1.55,
    color: 'var(--muted-foreground)',
    textWrap: 'pretty',
  },
  foot: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'center',
    marginTop: '8px',
  },
  progress: {
    flexGrow: 1,
    fontSize: 'var(--text-body)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
  },
});
