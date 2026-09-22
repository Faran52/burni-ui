import * as stylex from '@stylexjs/stylex';

const sweep = stylex.keyframes({
  from: {
    insetInlineStart: '-40%',
  },
  to: {
    insetInlineStart: '100%',
  },
});

const sweepDown = stylex.keyframes({
  from: {
    insetBlockStart: '-40%',
  },
  to: {
    insetBlockStart: '100%',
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
      'default': 'width var(--motion-fast) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  rangeVertical: {
    width: '100%',
    height: 'auto',
    transition: {
      'default': 'height var(--motion-fast) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  // A width the machine leaves unset, because an indeterminate bar reports no percentage.
  rangeBusy: {
    position: 'absolute',
    insetBlock: 0,
    width: '40%',
    animationName: {
      'default': sweep,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: '1.1s',
    animationTimingFunction: 'var(--motion-ease)',
    animationIterationCount: 'infinite',
  },
  rangeBusyVertical: {
    insetBlock: 'auto',
    insetInline: 0,
    width: '100%',
    height: '40%',
    animationName: {
      'default': sweepDown,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  complete: {
    backgroundColor: 'var(--ok)',
  },
});
