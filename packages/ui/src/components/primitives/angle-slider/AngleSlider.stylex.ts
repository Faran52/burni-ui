import * as stylex from '@stylexjs/stylex';

// Registered, or nothing would ease it. In degrees, and on past a full turn.
export const vars = stylex.defineVars({
  '--burni-dial-turn': stylex.types.number(0),
});

export const styles = stylex.create({
  row: {
    display: 'flex',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  // The knob's middle goes round 23px from the dial's.
  dial: {
    '--burni-lens-x': 'calc(32px + 23px * sin(var(--angle)))',
    '--burni-lens-y': 'calc(32px - 23px * cos(var(--angle)))',
    'transitionProperty': '--burni-lens-scale, --burni-dial-turn',
    'transitionDuration': {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    'position': 'relative',
    'flexShrink': 0,
    'width': '64px',
    'height': '64px',
    'cursor': 'grab',
    'borderRadius': '50%',
  },
  // The names are Zag's, which turns the knob by them, a step at a time.
  turned: (turn: number) => ({
    [vars['--burni-dial-turn']]: turn,
    '--angle': `calc(${vars['--burni-dial-turn']} * 1deg)`,
    '--value': `mod(${vars['--burni-dial-turn']}, 360)`,
  }),
  turnedRtl: {
    '--angle': `calc(${vars['--burni-dial-turn']} * -1deg)`,
  },
  following: {
    transitionDuration: {
      'default': 'var(--motion-toggle), 0s',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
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
    opacity: 'var(--field-fade, .5)',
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
