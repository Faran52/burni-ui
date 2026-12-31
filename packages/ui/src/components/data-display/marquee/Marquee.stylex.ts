import * as stylex from '@stylexjs/stylex';

// How far the row coasts once it is told to stop.
export const vars = stylex.defineVars({
  '--burni-marquee-coast': stylex.types.length('0px'),
});

const scroll = stylex.keyframes({
  from: {
    translate: `${vars['--burni-marquee-coast']} 0`,
  },
  to: {
    translate: `calc(var(--marquee-translate) + ${vars['--burni-marquee-coast']}) 0`,
  },
});

// On the root, so every copy stops together.
export const marker = stylex.defineMarker();

const STILL = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
  // The stop is a pause plus a coast that starts at the row's own speed; let go, the coast runs back
  // under the moving row, which so gathers speed from nothing.
  root: {
    transitionDuration: 'var(--motion-rise)',
    transitionProperty: {
      default: '--burni-marquee-coast',
      [STILL]: 'none',
    },
    // Even braking: its slope falls in a straight line from twice the average to nothing.
    transitionTimingFunction: 'cubic-bezier(.3333, .6667, .6667, 1)',
  },
  coast: (rest: string, stopped: string) => ({
    [vars['--burni-marquee-coast']]: {
      'default': rest,
      ':is(:hover, :focus-within)': stopped,
    },
  }),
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
    // Zag 1.50 resumes when the pointer leaves, even with focus still inside, so CSS pauses it.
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
