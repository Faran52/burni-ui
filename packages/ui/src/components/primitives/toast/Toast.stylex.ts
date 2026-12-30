import * as stylex from '@stylexjs/stylex';

// On the toast, so its close button can see the pointer come.
export const marker = stylex.defineMarker();

export const styles = stylex.create({
  // Placement, stacking and gap are the machine's, written inline off the store.
  stack: {
    padding: '14px',
    pointerEvents: 'none',
  },
  // `--lift` and `--offset` are Zag's, inline: which way the stack runs and how far along this one is.
  toast: {
    '--foreground-2': {
      'default': 'var(--glass-foreground-2)',
      '@media (prefers-reduced-transparency: reduce)': 'inherit',
      '@media (prefers-contrast: more)': 'inherit',
    },
    '--muted-foreground': {
      'default': 'var(--glass-muted-foreground)',
      '@media (prefers-reduced-transparency: reduce)': 'inherit',
      '@media (prefers-contrast: more)': 'inherit',
    },
    'translate': {
      'default': 'var(--burni-toast-pull, 0px) calc(var(--lift) * var(--offset))',
      ':not([data-mounted])': '0 calc(var(--lift) * (var(--offset) - 8px))',
    },
    'scale': {
      'default': '1',
      ':is([data-state="closed"])': '.97',
    },
    'height': 'var(--height)',
    'opacity': 'var(--opacity)',
    'willChange': 'translate, opacity, scale',
    'transitionProperty': {
      'default': 'translate, scale, opacity, height',
      '@media (prefers-reduced-motion: reduce)': 'opacity',
    },
    // Gone before the ones after it have closed the gap.
    'transitionDuration': {
      'default': 'var(--motion-rise)',
      ':is([data-state="closed"])': 'var(--motion-fast)',
      ':is([data-swiping])': '0s',
    },
    'transitionTimingFunction': 'var(--motion-toggle-ease)',
    'touchAction': 'pan-y',
    'display': 'flex',
    'gap': '9px',
    'alignItems': 'flex-start',
    'width': 'max-content',
    'maxWidth': 'min(22rem, calc(100vw - 28px))',
    'paddingTop': '10px',
    'paddingRight': '10px',
    'paddingBottom': '10px',
    'paddingLeft': '12px',
    'fontSize': 'var(--text-body)',
    'color': 'var(--foreground-2)',
    'pointerEvents': 'auto',
    'backgroundColor': {
      'default': 'color-mix(in srgb, var(--burni-toast-tint, var(--glass)) var(--glass-opacity), transparent)',
      '@media (prefers-reduced-transparency: reduce)': 'var(--burni-toast-tint, var(--popover))',
      '@media (prefers-contrast: more)': 'var(--burni-toast-tint, var(--popover))',
    },
    'borderRadius': 'var(--radius-lg)',
    'boxShadow': 'var(--rim), var(--shadow-panel)',
    'backdropFilter': {
      'default': `blur(var(--glass-blur)) saturate(var(--glass-sat)) brightness(var(--glass-lift))
        var(--glass-bend, opacity(1))`,
      '@media (prefers-reduced-transparency: reduce)': 'none',
      '@media (prefers-contrast: more)': 'none',
    },
  },
  toastFlat: {
    '--foreground-2': null,
    '--muted-foreground': null,
    'backgroundColor': 'var(--burni-toast-tint, var(--popover))',
    'boxShadow': 'inset 0 0 0 1px var(--raised)',
    'backdropFilter': 'none',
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
    overflowWrap: 'anywhere',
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
      ':hover': 'rgb(var(--veil) / .08)',
    },
    outlineOffset: '1px',
    opacity: {
      'default': 0,
      '@media (hover: none)': 1,
      [stylex.when.ancestor(':hover', marker)]: 1,
      ':focus-visible': 1,
    },
    transitionProperty: 'opacity, color, background-color',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
  },
});
