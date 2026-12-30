import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // `display` only while open, so the UA rule behind `hidden` still hides it.
  open: {
    display: 'flex',
  },
  root: {
    flexDirection: 'column',
    borderRadius: 'var(--radius-xl)',
    transitionProperty: {
      'default': 'border-radius',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionDuration: 'var(--motion-rise)',
    transitionTimingFunction: 'var(--motion-toggle-ease)',
  },
  maximized: {
    borderRadius: 0,
  },
  head: {
    display: 'flex',
    flexShrink: 0,
    gap: '8px',
    alignItems: 'center',
    height: '44px',
    paddingInlineEnd: '8px',
    // A window behind another steps back, title and controls together.
    color: {
      'default': 'var(--foreground)',
      ':is([data-behind])': 'var(--muted-foreground)',
    },
    transitionProperty: {
      'default': 'color',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionDuration: 'var(--motion-hover)',
  },
  drag: {
    display: 'flex',
    flexGrow: 1,
    alignItems: 'center',
    alignSelf: 'stretch',
    minWidth: 0,
    paddingInlineStart: '16px',
  },
  title: {
    overflow: 'hidden',
    color: 'inherit',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  actions: {
    display: 'flex',
    flexShrink: 0,
    gap: '2px',
  },
  // Room above for the focus ring of a control that comes first, which the scroller would cut.
  body: {
    paddingTop: '4px',
    paddingInline: '16px',
    paddingBottom: '16px',
  },
  // Half outside the panel, so a grip takes nothing from the head or from a scrollbar.
  edge: {
    width: '8px',
    height: '8px',
    margin: '-4px',
  },
  corner: {
    'width': '16px',
    'height': '16px',
    'margin': '-6px',
    // A quiet arc in the round of the corner, for the hand that looks for it.
    '::after': {
      position: 'absolute',
      width: '14px',
      height: '14px',
      pointerEvents: 'none',
      content: '""',
      borderWidth: 0,
      borderStyle: 'solid',
      borderColor: 'rgb(var(--veil) / .3)',
      opacity: {
        'default': 0,
        ':hover': 1,
      },
      transitionProperty: {
        'default': 'opacity',
        '@media (prefers-reduced-motion: reduce)': 'none',
      },
      transitionDuration: 'var(--motion-hover)',
    },
  },
  ne: {
    '::after': {
      top: '9px',
      right: '9px',
      borderTopWidth: '2px',
      borderRightWidth: '2px',
      borderTopRightRadius: '13px',
    },
  },
  se: {
    '::after': {
      bottom: '9px',
      right: '9px',
      borderBottomWidth: '2px',
      borderRightWidth: '2px',
      borderBottomRightRadius: '13px',
    },
  },
  sw: {
    '::after': {
      bottom: '9px',
      left: '9px',
      borderBottomWidth: '2px',
      borderLeftWidth: '2px',
      borderBottomLeftRadius: '13px',
    },
  },
  nw: {
    '::after': {
      top: '9px',
      left: '9px',
      borderTopWidth: '2px',
      borderLeftWidth: '2px',
      borderTopLeftRadius: '13px',
    },
  },
});
