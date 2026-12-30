import * as stylex from '@stylexjs/stylex';

const spin = stylex.keyframes({
  from: {
    rotate: '0deg',
  },
  to: {
    rotate: '360deg',
  },
});

export const styles = stylex.create({
  root: {
    // Holds the hidden label, which would otherwise make the page around a scroller taller.
    position: 'relative',
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: 'fit-content',
  },
  // The two names the machine reads back: every circle geometry it writes is in terms of them.
  gauge: (size: number, thickness: number) => ({
    '--size': `${String(size)}px`,
    '--thickness': `${String(thickness)}px`,
  }),
  circle: {
    gridColumnStart: '1',
    gridRowStart: '1',
    overflow: 'visible',
  },
  circleBusy: {
    animationName: {
      'default': spin,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: '1s',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
  track: {
    stroke: 'var(--primary)',
    strokeOpacity: 0.18,
  },
  range: {
    stroke: 'var(--primary)',
    strokeLinecap: 'round',
    transition: {
      'default': 'stroke-dashoffset var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  // A quarter of the ring, turning: an arc of a length nobody can read as a percentage.
  rangeBusy: {
    stroke: 'var(--primary)',
    strokeLinecap: 'round',
    strokeDasharray: 'calc(var(--circumference) * .25) calc(var(--circumference) * .75)',
  },
  rangeComplete: {
    stroke: 'var(--ok)',
  },
  value: {
    gridColumnStart: '1',
    gridRowStart: '1',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--foreground-2)',
  },
});
