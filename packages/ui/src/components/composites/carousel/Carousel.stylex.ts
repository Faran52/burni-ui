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
    transitionProperty: 'opacity, color, box-shadow',
    transitionDuration: {
      'default': 'var(--motion-fast), var(--motion-hover), var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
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
    transition: {
      'default': 'color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  dotCurrent: {
    color: 'var(--foreground)',
  },
  // The share of the page a dot stands for that is in view, written as the slides go by. Until
  // they first do, all of it is the current one's.
  dotMark: {
    width: 'calc(7px + 11px * var(--burni-carousel-share, 0))',
    height: '7px',
    backgroundColor: 'color-mix(in oklab, var(--foreground) calc(100% * var(--burni-carousel-share, 0)), currentColor)',
    borderRadius: '999px',
  },
  dotMarkCurrent: {
    width: 'calc(7px + 11px * var(--burni-carousel-share, 1))',
    backgroundColor: 'color-mix(in oklab, var(--foreground) calc(100% * var(--burni-carousel-share, 1)), currentColor)',
  },
});
