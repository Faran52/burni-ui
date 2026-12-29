import * as stylex from '@stylexjs/stylex';

const fadeIn = stylex.keyframes({
  from: {
    opacity: 0,
  },
});

const fadeAway = stylex.keyframes({
  from: {
    opacity: 1,
  },
});

export const styles = stylex.create({
  select: {
    // data-block arrives through the passthrough escape hatch rather than as a typed prop, so it
    // is matched on the element instead of keyed off a boolean that does not exist.
    display: {
      'default': 'inline-grid',
      ':is([data-block])': 'grid',
    },
    gridTemplateRows: 'auto',
    rowGap: '5px',
    gridTemplateColumns: 'minmax(0, 1fr)',
    width: {
      'default': 'auto',
      ':is([data-block])': '100%',
    },
    maxWidth: {
      'default': '14rem',
      ':is([data-block])': 'none',
    },
    position: 'relative',
    alignItems: 'center',
  },
  control: {
    display: 'flex',
    gap: '7px',
    alignItems: 'center',
    width: '100%',
    font: 'inherit',
    fontSize: 'var(--text-body)',
    textAlign: 'start',
    appearance: 'none',
    cursor: 'pointer',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-md)',
    // :focus-visible is browser-driven and controlExpanded is api.open-driven, but they are one
    // ring, so the open state reuses the token rather than restating it.
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':focus-visible': 'var(--ring-expanded)',
    },
    outlineWidth: 0,
    outlineStyle: 'none',
    transition: {
      'default': 'box-shadow var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    color: 'var(--foreground)',
  },
  controlSm: {
    height: '28px',
    paddingTop: '0',
    paddingRight: '26px',
    paddingBottom: '0',
    paddingLeft: '9px',
  },
  controlMd: {
    height: '36px',
    paddingTop: '0',
    paddingRight: '30px',
    paddingBottom: '0',
    paddingLeft: '11px',
  },
  controlExpanded: {
    outline: '0',
    boxShadow: 'var(--ring-expanded)',
  },
  controlInvalid: {
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
      ':focus-visible': 'var(--ring-invalid)',
    },
  },
  controlDisabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  // The native control, for a form post or a list short enough that the platform picker is
  // better than anything a kit can draw. Pixel identical to Select until it opens.
  native: {
    colorScheme: {
      'default': 'dark',
      ':is([data-theme="light"] *)': 'light',
    },
  },
  nativeOption: {
    color: 'var(--foreground)',
    backgroundColor: 'var(--popover)',
  },
  // Every label shares one cell, so the trigger holds the widest and never moves on a choice.
  valueStack: {
    position: 'relative',
    display: 'grid',
    flex: '1',
    gridTemplateColumns: 'minmax(0, 1fr)',
    minWidth: '0',
  },
  value: {
    gridColumnStart: '1',
    gridRowStart: '1',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  valueArriving: {
    animationName: {
      'default': fadeIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-fast)',
    animationTimingFunction: 'var(--motion-ease)',
  },
  // Out of the grid, so a longer label on its way out holds nothing open.
  valueLeaving: {
    position: 'absolute',
    insetInline: 0,
    opacity: 0,
    animationName: {
      'default': fadeAway,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-fast)',
    animationTimingFunction: 'var(--motion-ease)',
  },
  valueGhost: {
    visibility: 'hidden',
  },
  valuePlaceholder: {
    color: 'var(--muted-foreground)',
  },
  mark: {
    // Held to the control's row, so a hint below does not pull it off centre.
    position: 'absolute',
    gridRowStart: '1',
    gridRowEnd: '2',
    insetInlineEnd: '9px',
    display: 'grid',
    placeItems: 'center',
    color: 'var(--faint)',
    pointerEvents: 'none',
    rotate: '0deg',
    transitionProperty: {
      'default': 'rotate, color',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionDuration: 'var(--motion-dismiss)',
    transitionTimingFunction: 'var(--motion-ease)',
  },
  markOpen: {
    color: 'var(--muted-foreground)',
    rotate: '180deg',
    transitionDuration: 'var(--motion-pop)',
    transitionTimingFunction: 'var(--motion-pop-ease)',
  },
  label: {
    marginInlineEnd: '8px',
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
    whiteSpace: 'nowrap',
  },
  // The glass box. The listbox inside it scrolls, so the rim stays put while the rows move.
  listbox: {
    width: '100%',
    // Never narrower than the trigger, and wider when an option needs it. Zag writes the variable.
    minWidth: 'var(--reference-width)',
    maxWidth: 'max(20rem, var(--reference-width))',
    overflow: 'hidden',
    borderRadius: 'var(--radius-lg)',
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
  },
  // The highlighted row is where focus is; a ring round the whole list would be a second mark.
  listboxScroller: {
    padding: '5px',
    outlineStyle: 'none',
    overscrollBehavior: 'contain',
  },
  // Absolutely-positioned rows cannot push the panel wider, so a windowed panel carries a floor.
  listboxVirtual: {
    minWidth: 'max(14rem, var(--reference-width))',
  },
  // The scroller cannot also be the sized content, so the total height lives on a box inside it.
  sizerHeight: (total: number) => ({
    height: `${String(total)}px`,
  }),
  rowOffset: (start: number) => ({
    transform: `translateY(${String(start)}px)`,
  }),
  sizer: {
    position: 'relative',
    width: '100%',
  },
  virtualRow: {
    position: 'absolute',
    insetInlineStart: 0,
    top: 0,
    width: '100%',
  },
  listboxBusy: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBlock: '18px',
    paddingInline: '9px',
    fontSize: 'var(--text-body)',
    color: 'var(--muted-foreground)',
  },
  listboxEmpty: {
    paddingBlock: '16px',
    paddingInline: '9px',
    fontSize: 'var(--text-body)',
    color: 'var(--muted-foreground)',
    textAlign: 'center',
  },
});
