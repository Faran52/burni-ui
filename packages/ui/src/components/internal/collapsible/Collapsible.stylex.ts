import * as stylex from '@stylexjs/stylex';

const expandBlock = stylex.keyframes({
  from: {
    height: 0,
  },
  to: {
    height: 'var(--height)',
  },
});

const collapseBlock = stylex.keyframes({
  from: {
    height: 'var(--height)',
  },
  to: {
    height: 0,
  },
});

const expandInline = stylex.keyframes({
  from: {
    width: 0,
  },
  to: {
    width: 'var(--width)',
  },
});

const collapseInline = stylex.keyframes({
  from: {
    width: 'var(--width)',
  },
  to: {
    width: 0,
  },
});

// Zag measures `--height` and `--width`, and hides the content on this animation's `animationend`.
export const collapsibleContent = stylex.create({
  block: {
    overflow: 'hidden',
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
    animationDuration: 'var(--motion-collapse)',
    animationTimingFunction: 'var(--motion-collapse-ease)',
    animationName: {
      'default': null,
      '@media (prefers-reduced-motion: no-preference)': {
        'default': null,
        ':is([data-state="open"])': expandBlock,
        ':is([data-state="closed"])': collapseBlock,
      },
    },
  },
  inline: {
    animationName: {
      'default': null,
      '@media (prefers-reduced-motion: no-preference)': {
        'default': null,
        ':is([data-state="open"])': expandInline,
        ':is([data-state="closed"])': collapseInline,
      },
    },
  },
});
