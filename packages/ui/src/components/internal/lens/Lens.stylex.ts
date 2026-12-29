import * as stylex from '@stylexjs/stylex';

// A knob at rest is this much of the one that is held.
const REST = 0.625;

// Registered, not merely declared: a mask cannot follow a number the browser does not animate.
export const vars = stylex.defineVars({
  '--burni-lens-scale': stylex.types.number(REST),
});

export const styles = stylex.create({
  // On the control. `--burni-lens-x` is where the knob's centre stands along it.
  control: {
    [vars['--burni-lens-scale']]: REST,
    containerType: 'inline-size',
    transitionProperty: '--burni-lens-scale',
    transitionDuration: {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-toggle-ease)',
  },
  controlHeld: {
    [vars['--burni-lens-scale']]: 1,
  },
  // Cut out under the knob, so only the bent copy shows through it.
  cut: {
    maskImage: 'linear-gradient(#000 0 0), var(--burni-lens-pill)',
    maskComposite: 'exclude',
    maskRepeat: 'no-repeat',
    maskPosition: `0 0,
      calc(var(--burni-lens-x) - var(--burni-lens-width) * ${vars['--burni-lens-scale']} / 2) 50%`,
    maskSize: `auto,
      calc(var(--burni-lens-width) * ${vars['--burni-lens-scale']})
      calc(var(--burni-lens-height) * ${vars['--burni-lens-scale']})`,
  },
  // The same on a control that is moved along in both directions, `--burni-lens-y` being the other.
  cutRound: {
    maskPosition: `0 0,
      calc(var(--burni-lens-x) - var(--burni-lens-width) * ${vars['--burni-lens-scale']} / 2)
      calc(var(--burni-lens-y) - var(--burni-lens-height) * ${vars['--burni-lens-scale']} / 2)`,
  },
  // Drawn at its held size and scaled down at rest: growing is then a scale and not a layout.
  lens: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 'var(--burni-lens-width)',
    height: 'var(--burni-lens-height)',
    borderRadius: '999px',
    boxShadow: '0 1px 2px rgb(0 0 0 / .25), 0 3px 9px rgb(0 0 0 / .26)',
    translate: '-50% -50%',
    scale: vars['--burni-lens-scale'],
    pointerEvents: 'none',
  },
  clip: {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    borderRadius: 'inherit',
  },
  scene: {
    position: 'absolute',
    inset: 0,
  },
  size: (width: number, height: number, pill: string) => ({
    '--burni-lens-width': `${String(width)}px`,
    '--burni-lens-height': `${String(height)}px`,
    '--burni-lens-pill': pill,
  }),
  bent: (filter: string) => ({
    filter,
  }),
  // As wide as the control and lying where the control does, seen from the knob.
  copy: {
    position: 'absolute',
    top: '50%',
    left: 0,
    width: '100cqw',
    translate: 'calc(var(--burni-lens-width) / 2 - var(--burni-lens-x)) -50%',
  },
  copyRound: {
    top: 0,
    translate: `calc(var(--burni-lens-width) / 2 - var(--burni-lens-x))
      calc(var(--burni-lens-height) / 2 - var(--burni-lens-y))`,
  },
  cover: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'var(--burni-lens-cover, #fff)',
    borderRadius: 'inherit',
    boxShadow: 'var(--burni-lens-ring, none)',
    transitionProperty: 'opacity, background-color',
    transitionDuration: {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-toggle-ease)',
  },
  coverHeld: {
    opacity: 0.05,
  },
  defs: {
    position: 'absolute',
  },
  // Light on the edge of clear glass. At rest the knob is solid and has none.
  rim: {
    position: 'absolute',
    inset: 0,
    backgroundImage: `linear-gradient(180deg,
      rgb(255 255 255 / .14), rgb(255 255 255 / .02) 45%, rgb(255 255 255 / .08))`,
    borderRadius: 'inherit',
    boxShadow: `inset 0 1px .5px rgb(255 255 255 / .75), inset 0 -1px .5px rgb(255 255 255 / .35),
      inset 0 0 0 .5px rgb(255 255 255 / .35), inset 0 0 6px rgb(255 255 255 / .22)`,
    opacity: 0,
    transitionProperty: 'opacity',
    transitionDuration: {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-toggle-ease)',
  },
  rimHeld: {
    opacity: 1,
  },
});
