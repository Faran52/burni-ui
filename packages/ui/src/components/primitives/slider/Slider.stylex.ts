import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  row: {
    display: 'flex',
    alignItems: 'center',
  },
  root: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: '30px',
    touchAction: 'none',
    cursor: {
      'default': 'grab',
      ':is([data-dragging])': 'grabbing',
    },
  },
  readOnly: {
    cursor: 'default',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  // Zag nests the range inside the track and places both, so the rail is the row's flexible bar.
  rail: {
    flex: '1',
    minWidth: 0,
    height: '6px',
    backgroundColor: 'var(--sink-deep)',
    borderRadius: '999px',
    boxShadow: 'var(--sink-edge)',
  },
  // The fill spans the whole track rather than stopping at the centre of the thumb. Tracking the
  // centre leaves half a thumb of empty track at 0 and half unfilled at 100.
  fill: {
    height: '6px',
    backgroundColor: 'var(--primary)',
    borderRadius: '999px',
  },
  copy: {
    position: 'relative',
    display: 'block',
  },
  // The knob's box at rest, which Zag measures and places. The lens grows out of it.
  thumb: {
    position: 'absolute',
    width: '20px',
    height: '16px',
    borderRadius: '999px',
    outlineOffset: '2px',
  },
  thumbFlat: {
    '--burni-lens-cover': 'var(--foreground)',
  },
  // Where Zag puts the knob: inside both ends of the rail, or with its middle on them.
  place: (share: number) => ({
    '--burni-lens-x': `calc(10px + ${String(share)} * (100cqw - 20px))`,
  }),
  placeOver: (share: number) => ({
    '--burni-lens-x': `calc(${String(share)} * 100cqw)`,
  }),
  value: {
    minWidth: '3ch',
    marginInlineStart: '12px',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
    textAlign: 'end',
  },
});
