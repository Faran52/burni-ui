import * as stylex from '@stylexjs/stylex';

// Keeps the panel visible for the transition: Zag only waits on a CSS animation. Two, so a reversal restarts it.
const holdOpen = stylex.keyframes({
  to: {
    visibility: 'visible',
  },
});

const holdClosed = stylex.keyframes({
  from: {
    visibility: 'visible',
  },
});

// Transitions, so a reversal leaves from where the panel is rather than restarting.
export const collapsibleContent = stylex.create({
  block: {
    // Hidden without `display: none`, which would leave an opening nothing to transition from.
    display: 'grid',
    visibility: {
      'default': null,
      ':is([aria-hidden="true"])': 'hidden',
    },
    overflow: 'hidden',
    gridTemplateRows: {
      'default': '1fr',
      ':is([data-state="closed"])': '0fr',
      ':is([aria-hidden="true"])': '0fr',
    },
    opacity: {
      'default': 1,
      ':is([data-state="closed"])': 0,
      ':is([aria-hidden="true"])': 0,
    },
    transitionProperty: 'grid-template-rows, grid-template-columns, opacity',
    transitionDuration: {
      'default': 'var(--motion-collapse)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-collapse-ease)',
    animationDuration: 'var(--motion-collapse)',
    animationName: {
      'default': null,
      '@media (prefers-reduced-motion: no-preference)': {
        'default': null,
        ':is([data-state="open"])': holdOpen,
        ':is([data-state="closed"])': holdClosed,
      },
    },
  },
  inline: {
    gridTemplateRows: null,
    gridTemplateColumns: {
      'default': '1fr',
      ':is([data-state="closed"])': '0fr',
      ':is([aria-hidden="true"])': '0fr',
    },
  },
  // The grid item, unpadded: a track cannot shrink below its item's padding.
  item: {
    minHeight: 0,
    minWidth: 0,
  },
});
