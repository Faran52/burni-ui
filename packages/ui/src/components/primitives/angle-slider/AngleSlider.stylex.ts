import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  row: {
    display: 'flex',
    alignItems: 'center',
    justifySelf: 'start',
  },
  // The knob's middle goes round 23px from the dial's.
  dial: {
    '--burni-lens-x': 'calc(32px + 23px * sin(var(--angle)))',
    '--burni-lens-y': 'calc(32px - 23px * cos(var(--angle)))',
    'position': 'relative',
    'flexShrink': 0,
    'width': '64px',
    'height': '64px',
    'cursor': 'grab',
    'borderRadius': '50%',
  },
  face: {
    position: 'absolute',
    inset: 0,
    display: 'block',
  },
  held: {
    cursor: 'grabbing',
  },
  readOnly: {
    cursor: 'default',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  dialCopy: {
    position: 'relative',
    display: 'block',
    height: '64px',
  },
  // Inset by what the thumb overhangs, so the thumb stays inside the dial.
  rail: {
    position: 'absolute',
    inset: '6px',
    backgroundColor: 'var(--sink-deep)',
    backgroundImage: 'conic-gradient(var(--primary) calc(var(--value) * 1deg), transparent 0)',
    borderRadius: '50%',
    boxShadow: 'var(--sink-edge)',
    maskImage: 'radial-gradient(farthest-side, transparent calc(100% - 6.5px), black calc(100% - 6px))',
  },
  // Zag turns the angle round for a right-to-left reader, so the fill goes the same way.
  railRtl: {
    transform: 'scaleX(-1)',
  },
  // Zag rotates the thumb: this carries it out to the rail, and turns the knob upright again.
  thumb: {
    position: 'absolute',
    top: 'calc(50% - 8px)',
    left: 'calc(50% - 10px)',
    width: '20px',
    height: '16px',
    transform: 'translateY(-23px) rotate(calc(var(--angle) * -1))',
    borderRadius: '999px',
    outlineOffset: '2px',
  },
  thumbFlat: {
    '--burni-lens-cover': 'var(--foreground)',
  },
  thumbReadOnly: {
    '--burni-lens-cover': 'var(--muted-foreground)',
  },
  value: {
    minWidth: '4ch',
    marginInlineStart: '12px',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
    textAlign: 'end',
  },
});
