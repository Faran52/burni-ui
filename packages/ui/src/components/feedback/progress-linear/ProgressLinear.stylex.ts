import * as stylex from '@stylexjs/stylex';

const glide = stylex.keyframes({
  from: {
    translate: '-100% 0',
  },
  // Its own width further than the track is long, so it leaves before it comes round.
  to: {
    translate: '182% 0',
  },
});

const glideDown = stylex.keyframes({
  from: {
    translate: '0 -100%',
  },
  to: {
    translate: '0 182%',
  },
});

export const styles = stylex.create({
  root: {
    display: 'grid',
    gap: '7px',
    width: '100%',
  },
  rootVertical: {
    justifyItems: 'center',
    width: 'auto',
    height: '100%',
  },
  head: {
    display: 'flex',
    gap: '10px',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 'var(--text-body)',
    color: 'var(--foreground-2)',
  },
  value: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
  },
  track: {
    position: 'relative',
    overflow: 'hidden',
    width: '100%',
    height: '6px',
    backgroundColor: 'var(--sink-deep)',
    borderRadius: '999px',
    boxShadow: 'var(--sink-edge)',
  },
  trackVertical: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    width: '6px',
    height: '100%',
    minHeight: '96px',
  },
  range: {
    height: '100%',
    backgroundColor: 'var(--primary)',
    borderRadius: '999px',
    transition: {
      'default': 'width var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  rangeVertical: {
    width: '100%',
    height: 'auto',
    transition: {
      'default': 'height var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  // A width the machine leaves unset, because an indeterminate bar reports no percentage.
  rangeBusy: {
    position: 'absolute',
    insetBlock: 0,
    left: 0,
    // Held still at a part of the track it would read as a figure.
    width: {
      'default': '55%',
      '@media (prefers-reduced-motion: reduce)': '100%',
    },
    backgroundColor: 'transparent',
    backgroundImage: 'linear-gradient(to right, transparent, var(--primary), transparent)',
    animationName: {
      'default': glide,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: '1.7s',
    animationTimingFunction: 'cubic-bezier(.45,0,.55,1)',
    animationIterationCount: 'infinite',
  },
  rangeBusyRtl: {
    animationDirection: 'reverse',
  },
  rangeBusyVertical: {
    insetBlock: '0 auto',
    width: '100%',
    height: {
      'default': '55%',
      '@media (prefers-reduced-motion: reduce)': '100%',
    },
    backgroundImage: 'linear-gradient(to bottom, transparent, var(--primary), transparent)',
    animationName: {
      'default': glideDown,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  complete: {
    backgroundColor: 'var(--ok)',
  },
});
