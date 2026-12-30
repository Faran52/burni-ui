import * as stylex from '@stylexjs/stylex';

const light = stylex.keyframes({
  from: {
    boxShadow: '0 0 0 2px transparent',
  },
});

export const styles = stylex.create({
  // Every layer is level with the dialogs and drawn after them, so a tour can point into one.
  scrim: {
    zIndex: 60,
    // An open dialog takes the pointer from the whole page.
    pointerEvents: 'auto',
    backgroundColor: 'var(--scrim)',
    transitionTimingFunction: 'var(--motion-toggle-ease)',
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
    transitionTimingFunction: 'var(--motion-toggle-ease)',
    transitionDuration: 'var(--motion-rise)',
    transitionProperty: {
      'default': 'left, top, width, height',
      ':is([data-instant])': 'none',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  lighting: {
    animationName: {
      'default': light,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  positioner: {
    // The machine adds its own two layers to this.
    '--tour-z-index': '58',
    'zIndex': 60,
    'transitionTimingFunction': 'var(--motion-toggle-ease)',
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
    gridTemplateRows: 'auto minmax(0, 1fr)',
    gap: '6px',
    width: 'min(320px, calc(100vw - 24px))',
    padding: '16px',
    borderRadius: 'var(--radius-lg)',
  },
  title: {
    margin: 0,
    fontSize: 'var(--text-value)',
    fontWeight: 600,
    color: 'var(--foreground)',
  },
  detail: {
    fontSize: 'var(--text-body)',
    lineHeight: 1.55,
    color: 'var(--muted-foreground)',
    textWrap: 'pretty',
  },
  track: {
    height: '2px',
    marginTop: '8px',
    overflow: 'hidden',
    backgroundColor: 'rgb(var(--veil) / .1)',
    borderRadius: '999px',
  },
  fill: {
    height: '100%',
    backgroundColor: 'var(--primary)',
    borderRadius: '999px',
    transformOrigin: 'left',
    transitionProperty: {
      'default': 'scale',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionDuration: 'var(--motion-rise)',
    transitionTimingFunction: 'var(--motion-toggle-ease)',
  },
  fillRtl: {
    transformOrigin: 'right',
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
