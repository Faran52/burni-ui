import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '8px',
    minWidth: 0,
  },
  // A scroller clips the focus ring of what stands at its edge, so there is room for one.
  viewport: {
    paddingBlock: '2px',
    overflowY: 'hidden',
    borderRadius: 'var(--radius-lg)',
  },
  slide: {
    minWidth: 0,
  },
  controls: {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
  },
  pager: {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
    minWidth: 0,
  },
  step: {
    flexShrink: 0,
    width: '28px',
    paddingInline: 0,
  },
  stepSpent: {
    pointerEvents: 'none',
    opacity: 0.35,
  },
  dots: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    minWidth: 0,
  },
  dot: {
    display: 'grid',
    placeItems: 'center',
    width: '24px',
    height: '24px',
    color: {
      'default': 'color-mix(in oklab, var(--muted-foreground) 55%, transparent)',
      ':hover': 'var(--muted-foreground)',
    },
    borderRadius: 'var(--radius-md)',
    transitionProperty: 'color',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  dotCurrent: {
    color: 'var(--foreground)',
  },
  dotMark: {
    width: '7px',
    height: '7px',
    backgroundColor: 'currentColor',
    borderRadius: '50%',
  },
});
