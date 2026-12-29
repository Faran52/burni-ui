import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  row: {
    display: 'flex',
    alignItems: 'center',
    justifySelf: 'start',
  },
  dial: {
    position: 'relative',
    flexShrink: 0,
    width: '64px',
    height: '64px',
    cursor: 'grab',
    borderRadius: '50%',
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
  // Zag rotates the thumb: this carries it out to the rail, and turns its shadow upright again.
  thumb: {
    position: 'absolute',
    top: 'calc(50% - 9px)',
    left: 'calc(50% - 9px)',
    width: '18px',
    height: '18px',
    backgroundColor: 'white',
    transform: 'translateY(-23px) rotate(calc(var(--angle) * -1))',
    transitionProperty: 'background-color',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    borderRadius: '50%',
    boxShadow: 'var(--shadow-lens)',
    backdropFilter: 'blur(1px) saturate(150%) brightness(1.18)',
    outlineOffset: '2px',
  },
  thumbHeld: {
    backgroundColor: 'rgb(255 255 255 / .34)',
  },
  thumbFlat: {
    backgroundColor: 'var(--foreground)',
    backdropFilter: 'none',
  },
  thumbReadOnly: {
    backgroundColor: 'var(--muted-foreground)',
    boxShadow: 'none',
    backdropFilter: 'none',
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
