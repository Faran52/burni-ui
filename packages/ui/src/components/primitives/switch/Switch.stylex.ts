import * as stylex from '@stylexjs/stylex';

// Registered, not merely declared.
export const vars = stylex.defineVars({
  '--burni-switch-x': stylex.types.length('0px'),
});

export const styles = stylex.create({
  // The size macOS draws: a 26 by 16 knob, 2px from every edge.
  track: {
    '--burni-lens-x': `calc(15px + ${vars['--burni-switch-x']})`,
    [vars['--burni-switch-x']]: {
      'default': '0px',
      ':is([data-state="checked"])': '14px',
    },
    'position': 'relative',
    'flex': 'none',
    'width': '44px',
    'height': '20px',
    'borderRadius': '999px',
    'outlineOffset': '2px',
    'touchAction': 'pan-y',
  },
  trackRtl: {
    '--burni-lens-x': `calc(29px - ${vars['--burni-switch-x']})`,
  },
  // Apart from the control, whose focus ring the cut under the knob would take with it.
  rail: {
    position: 'absolute',
    inset: 0,
    backgroundColor: {
      'default': 'var(--sink)',
      ':is([data-state="checked"])': 'var(--primary)',
    },
    borderRadius: '999px',
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':is([data-state="checked"])':
        'inset 0 1px 2px rgb(0 0 0 / .18), inset 0 0 0 1px rgb(var(--veil) / .12)',
    },
    transition: {
      'default': 'background-color var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  // Smaller through the glass, about the middle of the knob.
  railCopy: {
    inset: '-10px 0 auto',
    height: '20px',
    transformOrigin: 'var(--burni-lens-x) 50%',
    scale: '.9 .75',
  },
  railFlat: {
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':is([data-state="checked"])': 'inset 0 0 0 1px color-mix(in oklab, var(--primary) 70%, #fff)',
    },
  },
  railInvalid: {
    boxShadow: 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
  },
  trackDisabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  thumb: {
    '--burni-lens-cover': {
      'default': 'var(--muted-foreground)',
      ':is([data-state="checked"])': '#fff',
    },
    'position': 'absolute',
    'top': '2px',
    'left': 0,
    'width': '26px',
    'height': '16px',
    'translate': 'calc(var(--burni-lens-x) - 13px) 0',
  },
  root: {
    position: 'relative',
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground-2)',
    cursor: 'pointer',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  },
  // As wide as the switch, until a note stands beside it.
  rootBare: {
    display: 'inline-flex',
    gap: 0,
  },
  text: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: '8px',
    alignItems: 'baseline',
  },
  // The gap before a note that is not there goes back to the row.
  notes: {
    '--note-gap': '0px',
    '--note-lead': '8px',
    'marginBlockStart': 0,
    'marginInlineStart': 'calc(-1 * var(--note-lead))',
  },
  notesAlone: {
    '--note-gap': '0px',
    '--note-lead': '10px',
    'marginBlockStart': 0,
  },
});
