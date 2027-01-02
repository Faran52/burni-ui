import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '8px',
    minWidth: 0,
  },
  // One cell for both, so the controls stand over the slides, and a level of its own for them.
  rootEdge: {
    gridTemplateRows: 'minmax(0, 1fr)',
    gap: 0,
    isolation: 'isolate',
    height: '100%',
  },
  // A scroller clips the focus ring of what stands at its edge, so there is room for one.
  viewport: {
    paddingBlock: '2px',
    overflowY: 'hidden',
    borderRadius: 'var(--radius-lg)',
  },
  // Nothing is left around it, so the focus ring goes inside.
  viewportEdge: {
    gridRow: 1,
    gridColumn: 1,
    gridTemplateRows: 'minmax(0, 1fr)',
    paddingBlock: 0,
    outlineOffset: '-2px',
    borderRadius: 0,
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
  // As wide as it has to be, so a swipe can start on either side.
  controlsEdge: {
    gridRow: 1,
    gridColumn: 1,
    alignSelf: 'end',
    justifySelf: 'center',
    padding: '4px',
    marginTop: 'calc(12px + env(safe-area-inset-top, 0px))',
    marginRight: 'calc(12px + env(safe-area-inset-right, 0px))',
    marginBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
    marginLeft: 'calc(12px + env(safe-area-inset-left, 0px))',
    borderRadius: 'var(--radius-lg)',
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
  dotEdge: {
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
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
