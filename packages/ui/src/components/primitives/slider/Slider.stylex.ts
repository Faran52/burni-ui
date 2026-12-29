import * as stylex from '@stylexjs/stylex';

// Registered, or nothing would ease it. From 0 at the start of the rail to 1 at its end.
export const vars = stylex.defineVars({
  '--burni-slider-along': stylex.types.number(0),
});

const ALONG = vars['--burni-slider-along'];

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
    transitionProperty: '--burni-lens-scale, --burni-slider-along',
    transitionDuration: {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    cursor: {
      'default': 'grab',
      ':is([data-dragging])': 'grabbing',
    },
  },
  following: {
    transitionDuration: {
      'default': 'var(--motion-toggle), 0s',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
  },
  readOnly: {
    cursor: 'default',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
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
    width: '26px',
    height: '16px',
    borderRadius: '999px',
    outlineOffset: '2px',
  },
  thumbFlat: {
    '--burni-lens-cover': 'var(--foreground)',
  },
  along: (share: number) => ({
    [vars['--burni-slider-along']]: share,
  }),
  // The names are Zag's, which places the knob and the range by them, a step at a time.
  place: {
    '--slider-thumb-offset-0': `calc(13px + ${ALONG} * (100cqw - 26px))`,
    '--slider-range-start': '0%',
    '--slider-range-end': `calc(100% - ${ALONG} * 100%)`,
    '--burni-lens-x': 'var(--slider-thumb-offset-0)',
  },
  // With its middle on the ends of the rail, not inside them.
  placeOver: {
    '--slider-thumb-offset-0': `calc(${ALONG} * 100cqw)`,
  },
  placeRtl: {
    '--burni-lens-x': 'calc(100cqw - var(--slider-thumb-offset-0))',
  },
  fromCenter: {
    '--slider-range-start': `min(50%, ${ALONG} * 100%)`,
    '--slider-range-end': `min(50%, 100% - ${ALONG} * 100%)`,
  },
  fromEnd: {
    '--slider-range-start': `calc(${ALONG} * 100%)`,
    '--slider-range-end': '0%',
  },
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
