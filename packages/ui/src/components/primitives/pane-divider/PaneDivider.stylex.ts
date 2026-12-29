import * as stylex from '@stylexjs/stylex';

// The handle owns every state because hover is the one Zag writes no attribute for.
export const vars = stylex.defineVars({
  '--burni-pane-grip': stylex.types.color('transparent'),
});

export const styles = stylex.create({
  pane: {
    position: 'relative',
    outlineOffset: '-2px',
  },
  shut: {
    visibility: 'hidden',
  },
  handle: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    [vars['--burni-pane-grip']]: {
      'default': 'transparent',
      ':hover': 'color-mix(in oklab, var(--muted-foreground) 55%, transparent)',
      ':is([data-focus])': 'var(--ring)',
      ':is([data-dragging])': 'var(--primary)',
      ':is([data-disabled])': 'transparent',
    },
    outlineOffset: '-2px',
  },
  handleHorizontal: {
    'width': '9px',
    'height': '100%',
    '::before': {
      backgroundColor: 'var(--hair)',
      bottom: 0,
      content: '""',
      position: 'absolute',
      top: 0,
      width: '1px',
    },
  },
  handleVertical: {
    'width': '100%',
    'height': '9px',
    '::before': {
      backgroundColor: 'var(--hair)',
      content: '""',
      height: '1px',
      insetInline: 0,
      position: 'absolute',
    },
  },
  grip: {
    position: 'relative',
    backgroundColor: vars['--burni-pane-grip'],
    borderRadius: '999px',
    transition: {
      'default': 'background-color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  gripHorizontal: {
    width: '3px',
    height: '38px',
  },
  gripVertical: {
    width: '38px',
    height: '3px',
  },
});
