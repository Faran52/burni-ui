import * as stylex from '@stylexjs/stylex';

/*
 * The sunken track with a travelling marker, shared by every one-of-N control that draws one.
 * SegmentedControl and Tabs are the same object to the eye, and two copies of these numbers drift
 * the first time one of them is tuned.
 */

// Opaque role tokens only. An alpha fill renders differently on glass and on a panel, and a
// segmented control sits on both.
const SELECTED = 'inset 0 1px 0 rgb(255 255 255 / .14), 0 1px 2px rgb(0 0 0 / .35)';

export const track = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    gap: '2px',
    width: 'fit-content',
    padding: '2px',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--sink-edge)',
  },
  rootFill: {
    width: '100%',
  },
  itemFill: {
    flex: '1',
    justifyContent: 'center',
  },
  // The machine places the marker on the axis itself, so a vertical track owes only the cross
  // inset and the size it reads.
  rootVertical: {
    flexDirection: 'column',
  },
  markerVertical: {
    insetBlock: 'auto',
    insetInline: '2px',
    width: 'auto',
    height: 'var(--height)',
  },
  item: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
    minHeight: '24px',
    paddingBlock: '3px',
    paddingInline: '10px',
    fontSize: 'var(--text-body)',
    fontWeight: 500,
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground-2)',
      ':active': 'var(--foreground)',
    },
    borderRadius: 'var(--radius-sm)',
    transitionProperty: 'color, background-color, box-shadow',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      ':active': 'calc(var(--motion-fast) / 2)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    outlineOffset: '1px',
  },
  itemSelected: {
    color: 'var(--foreground)',
  },
  itemDisabled: {
    color: 'var(--faint)',
    cursor: 'not-allowed',
  },
  // Only when no marker is travelling. With one, the fill is the marker, and drawing it twice
  // leaves the old cell lit until the travel lands.
  itemStill: {
    backgroundColor: 'var(--accent)',
    boxShadow: SELECTED,
  },
  itemStillFlat: {
    boxShadow: 'none',
  },
  // Placed by the machine, which measures the selected item and writes `--left` and `--width` onto
  // this element along with the transition it drives them with.
  marker: {
    '--transition-duration': 'var(--motion-toggle)',
    '--transition-timing-function': 'var(--motion-pop-ease)',
    'insetBlock': '2px',
    'zIndex': 0,
    'width': 'var(--width)',
    'backgroundColor': 'var(--accent)',
    'borderRadius': 'var(--radius-sm)',
    'boxShadow': SELECTED,
  },
  markerFlat: {
    boxShadow: 'none',
  },
});
