import * as stylex from '@stylexjs/stylex';

// The handle owns every state because hover is the one Zag writes no attribute for.
export const vars = stylex.defineVars({
  '--burni-pane-line': 'var(--border)',
  '--burni-pane-weight': '100%',
});

const POINTED = ':is(:hover:not(:focus-visible, [data-dragging], [data-disabled]))';

export const styles = stylex.create({
  pane: {
    position: 'relative',
    outlineOffset: '-2px',
  },
  shut: {
    visibility: 'hidden',
  },
  handle: {
    'position': 'relative',
    // Over the panes, so the whole of the reach below is its own.
    'zIndex': 1,
    'display': 'flex',
    'alignItems': 'center',
    'justifyContent': 'center',
    [vars['--burni-pane-line']]: {
      'default': 'var(--border)',
      [POINTED]: 'color-mix(in oklab, var(--primary) 45%, var(--border))',
      ':is(:focus-visible, [data-dragging])': 'var(--primary)',
    },
    // A third of the line's width is a hairline.
    [vars['--burni-pane-weight']]: {
      'default': '33.333%',
      ':is(:hover:not([data-disabled]), :focus-visible, [data-dragging])': '100%',
    },
    'outlineOffset': '-2px',
    // Room for the hand past what the layout gives it.
    '::after': {
      content: '""',
      position: 'absolute',
    },
  },
  handleHorizontal: {
    'width': '9px',
    'height': '100%',
    '::after': {
      insetBlock: 0,
      insetInline: {
        'default': '-2px',
        '@media (pointer: coarse)': '-10px',
      },
    },
  },
  handleVertical: {
    'width': '100%',
    'height': '9px',
    '::after': {
      insetBlock: {
        'default': '-2px',
        '@media (pointer: coarse)': '-10px',
      },
      insetInline: 0,
    },
  },
  // The line itself. It thickens as a scale, so neither pane moves for it.
  grip: {
    backgroundColor: vars['--burni-pane-line'],
    transitionDuration: 'var(--motion-hover), var(--motion-fast)',
    transitionProperty: {
      'default': 'background-color, scale',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  gripHorizontal: {
    scale: `${vars['--burni-pane-weight']} 1`,
    width: '3px',
    height: '100%',
  },
  gripVertical: {
    scale: `1 ${vars['--burni-pane-weight']}`,
    width: '100%',
    height: '3px',
  },
});
