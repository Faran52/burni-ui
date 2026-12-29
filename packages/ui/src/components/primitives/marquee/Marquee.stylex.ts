import * as stylex from '@stylexjs/stylex';

const scroll = stylex.keyframes({
  to: {
    translate: 'var(--marquee-translate) 0',
  },
});

// On the root, so every copy stops together.
export const marker = stylex.defineMarker();

const STILL = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
  viewport: {
    overflow: 'hidden',
    scrollPaddingInline: '32px',
    maskImage: {
      default: 'linear-gradient(to right, transparent, #000 24px calc(100% - 24px), transparent)',
      [STILL]: 'none',
    },
  },
  // Never narrower than the view, so one copy is enough to close the loop at any width.
  content: {
    flexWrap: {
      default: 'nowrap',
      [STILL]: 'wrap',
    },
    alignItems: 'center',
    justifyContent: 'space-around',
    width: {
      default: 'auto',
      [STILL]: '100%',
    },
    minWidth: '100%',
    paddingBlock: '4px',
    // A link that has scrolled past the start cannot be scrolled back to, so the keyboard starts it over.
    animationName: {
      default: scroll,
      [stylex.when.ancestor(':has(:focus-visible)', marker)]: 'none',
      [STILL]: 'none',
    },
    animationDuration: 'var(--marquee-duration)',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    // Zag 1.49 resumes when the pointer leaves, even with focus still inside, so CSS pauses it.
    animationPlayState: {
      default: 'running',
      [stylex.when.ancestor(':hover', marker)]: 'paused',
      [stylex.when.ancestor(':focus-within', marker)]: 'paused',
    },
  },
  paused: {
    animationPlayState: 'paused',
  },
  // Zag writes `display` inline, so the copy is taken out of the row and hidden instead.
  copy: {
    position: {
      default: 'static',
      [STILL]: 'absolute',
    },
    visibility: {
      default: 'visible',
      [STILL]: 'hidden',
    },
  },
  item: {
    flex: 'none',
    maxWidth: {
      default: 'none',
      [STILL]: '100%',
    },
  },
});
