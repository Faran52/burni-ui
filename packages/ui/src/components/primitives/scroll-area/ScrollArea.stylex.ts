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
  bound: (maxHeight: string) => ({
    maxHeight,
  }),
  bar: {
    padding: '2px',
    opacity: {
      default: 0,
      [SHOWN]: 1,
    },
    transition: {
      'default': 'opacity var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  barVertical: {
    display: {
      'default': 'none',
      ':is([data-overflow-y])': 'flex',
    },
    width: '10px',
  },
  barHorizontal: {
    display: {
      'default': 'none',
      ':is([data-overflow-x])': 'flex',
    },
    // The thumb grows across its bar and keeps the machine's length along it.
    flexDirection: 'column',
    height: '10px',
  },
  thumb: {
    flex: '1',
    backgroundColor: {
      'default': 'var(--raised)',
      ':is([data-dragging])': 'var(--muted-foreground)',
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
