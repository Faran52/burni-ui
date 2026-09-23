import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  select: {
    // data-block arrives through the passthrough escape hatch rather than as a typed prop, so it
    // is matched on the element instead of keyed off a boolean that does not exist.
    display: {
      'default': 'inline-flex',
      ':is([data-block])': 'flex',
    },
    width: {
      'default': 'auto',
      ':is([data-block])': '100%',
    },
    maxWidth: {
      'default': '16rem',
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
    transition: 'box-shadow var(--motion-fast) var(--motion-ease), color var(--motion-fast)',
    color: {
      'default': 'var(--foreground)',
      ':hover': 'var(--foreground)',
    },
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
    opacity: '.5',
  },
  // The native control, for a form post or a list short enough that the platform picker is
  // better than anything a kit can draw. Pixel identical to Select until it opens.
  native: {
    colorScheme: 'dark',
  },
  nativeOption: {
    color: 'var(--foreground)',
    backgroundColor: 'var(--popover)',
  },
  // Every label shares one cell, so the trigger holds the widest and never moves on a choice.
  valueStack: {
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
  valueGhost: {
    visibility: 'hidden',
  },
  valuePlaceholder: {
    color: 'var(--muted-foreground)',
  },
  mark: {
    position: 'absolute',
    insetInlineEnd: '9px',
    display: 'grid',
    placeItems: 'center',
    color: 'var(--faint)',
    pointerEvents: 'none',
    rotate: '0deg',
    transition: 'rotate var(--motion-fast) var(--motion-ease)',
  },
  markOpen: {
    color: 'var(--muted-foreground)',
    rotate: '180deg',
  },
  label: {
    marginInlineEnd: '8px',
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
    whiteSpace: 'nowrap',
  },
  // One element now: Zag puts hidden and data-side on whatever takes getContentProps, so the
  // panel and the list are the same node. Both attributes are read off it directly.
  listbox: {
    width: '100%',
    // Never narrower than the trigger, and wider when an option needs it. Zag writes the variable.
    minWidth: 'var(--reference-width)',
    padding: '5px',
    margin: '0',
    borderRadius: 'var(--radius-xl)',
    listStyle: 'none',
    transformOrigin: {
      'default': 'top center',
      ':is([data-side="top"])': 'bottom center',
    },
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
    maxHeight: 'var(--lnt-listbox-max, 15.5rem)',
    overflowY: 'auto',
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
