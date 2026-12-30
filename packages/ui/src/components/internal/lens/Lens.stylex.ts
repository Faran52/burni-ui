import * as stylex from '@stylexjs/stylex';

// How tall every knob is at rest, whatever it grows to.
const REST = 16;

// Registered, not merely declared: a mask cannot follow a number the browser does not animate.
export const vars = stylex.defineVars({
  '--burni-lens-scale': stylex.types.number(1),
});

export const styles = stylex.create({
  // On the control. `--burni-lens-x` is where the knob's centre stands along it.
  control: {
    [vars['--burni-lens-scale']]: 'var(--burni-lens-rest)',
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
    // Clipped to the round end of a rail, the two layers no longer cancel out along it.
    maskClip: 'no-clip',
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
    boxShadow: '0 0 0 .5px rgb(0 0 0 / .06), 0 1px 5px rgb(0 0 0 / .16)',
    translate: '-50% -50%',
    scale: vars['--burni-lens-scale'],
    pointerEvents: 'none',
    transitionProperty: 'box-shadow',
    transitionDuration: {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-toggle-ease)',
  },
  lensHeld: {
    boxShadow: 'var(--shadow-lens)',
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
    '--burni-lens-rest': REST / height,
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
    opacity: 0.12,
  },
  defs: {
    position: 'absolute',
  },
  // The line round clear glass, darkest at its two ends. At rest the knob is solid and has none.
  rim: {
    boxSizing: 'border-box',
    position: 'absolute',
    inset: 0,
    padding: '.75px',
    backgroundImage: 'var(--rim-lens)',
    borderRadius: 'inherit',
    mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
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
