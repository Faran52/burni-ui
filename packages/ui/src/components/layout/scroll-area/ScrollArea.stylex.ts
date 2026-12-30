import * as stylex from '@stylexjs/stylex';

// Shown only while something is happening: a pointer over the area, a scroll, a thumb held.
const SHOWN = ':is([data-hover], [data-scrolling], [data-dragging])';

export const styles = stylex.create({
  root: {
    display: 'grid',
    // A row that may be shorter than its content, or a parent of a set height never makes it scroll.
    gridTemplateRows: 'minmax(0, 1fr)',
    maxHeight: '100%',
    overflow: 'hidden',
  },
  // The machine draws the thumb, so the one the browser draws would be a second bar.
  viewport: {
    height: '100%',
    scrollbarWidth: 'none',
    borderRadius: 'inherit',
    // Inside the edge: the root clips anything drawn outside it.
    outlineOffset: '-2px',
  },
  // `break-word` would leave the long word in the width that the content asks for.
  content: {
    overflowWrap: 'anywhere',
  },
  bound: (maxHeight: string) => ({
    maxHeight,
  }),
  // The content runs out under an edge only as far as there is more of it past that edge.
  edges: {
    maskImage: {
      'default': 'none',
      ':is([data-overflow-x], [data-overflow-y])': `linear-gradient(to bottom,
        transparent, #000 min(16px, var(--scroll-area-overflow-y-start, 0px)),
        #000 calc(100% - min(16px, var(--scroll-area-overflow-y-end, 0px))), transparent),
        linear-gradient(to right,
        transparent, #000 min(16px, var(--scroll-area-overflow-x-start, 0px)),
        #000 calc(100% - min(16px, var(--scroll-area-overflow-x-end, 0px))), transparent)`,
      // A mask would wear the ring away with the rows.
      ':focus-visible': 'none',
    },
    maskComposite: 'intersect',
  },
  edgesRtl: {
    maskImage: {
      'default': 'none',
      ':is([data-overflow-x], [data-overflow-y])': `linear-gradient(to bottom,
        transparent, #000 min(16px, var(--scroll-area-overflow-y-start, 0px)),
        #000 calc(100% - min(16px, var(--scroll-area-overflow-y-end, 0px))), transparent),
        linear-gradient(to left,
        transparent, #000 min(16px, var(--scroll-area-overflow-x-start, 0px)),
        #000 calc(100% - min(16px, var(--scroll-area-overflow-x-end, 0px))), transparent)`,
      ':focus-visible': 'none',
    },
  },
  bar: {
    padding: '3px',
    opacity: {
      default: 0,
      [SHOWN]: 1,
    },
    transitionDelay: {
      default: 'var(--motion-rise), 0s',
      [SHOWN]: '0s',
    },
    transitionDuration: 'var(--motion-hover), var(--motion-fast)',
    transitionProperty: {
      'default': 'opacity, padding',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  // The thumb widens away from the edge it lies along.
  barVertical: {
    display: {
      'default': 'none',
      ':is([data-overflow-y])': 'flex',
    },
    width: '14px',
    paddingInlineStart: {
      'default': '6px',
      ':is(:hover, [data-dragging])': '3px',
    },
  },
  barHorizontal: {
    display: {
      'default': 'none',
      ':is([data-overflow-x])': 'flex',
    },
    // The thumb grows across its bar and keeps the machine's length along it.
    flexDirection: 'column',
    height: '14px',
    paddingTop: {
      'default': '6px',
      ':is(:hover, [data-dragging])': '3px',
    },
  },
  thumb: {
    flex: '1',
    backgroundColor: {
      'default': 'rgb(var(--veil) / .34)',
      ':is(:hover:not([data-dragging]))': 'rgb(var(--veil) / .46)',
      ':is([data-dragging])': 'rgb(var(--veil) / .56)',
    },
    borderRadius: '999px',
    transition: {
      'default': 'background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  corner: {
    display: {
      'default': 'block',
      ':is([data-state="hidden"])': 'none',
    },
  },
});
