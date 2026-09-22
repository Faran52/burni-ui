import * as stylex from '@stylexjs/stylex';

import { ramp } from '../../internal/ramp/Ramp.stylex.ts';

export const styles = stylex.create({
  base: {
    position: 'relative',
    display: 'inline-flex',
    gap: '6px',
    alignItems: 'center',
    justifyContent: 'center',
    font: 'inherit',
    fontWeight: 500,
    whiteSpace: 'nowrap',
    borderRadius: 'var(--radius-md)',
    /*
     * The two ramp stops by name, not `background`. `background-image` has an animation type of
     * discrete, so a gradient named through the shorthand swaps at the halfway point instead of
     * fading, which is what made hover snap. The stops are registered `<color>`s, which is the
     * whole reason they are registered, and the gradient re-resolves every frame as they move.
     *
     * Written out rather than read off the vars object: `transition-property` takes a property
     * name, and the vars object gives back a `var()` reference to its value.
     */
    transitionProperty: '--lnt-lit, --lnt-shade, background-color, box-shadow, color, translate',

    // Positional, against the list above. Everything hover touches shares one clock so the wash,
    // the rim and the label read as a single move; the press keeps its own, quicker one.
    transitionDuration: {
      'default': [
        'var(--motion-hover)', 'var(--motion-hover)', 'var(--motion-hover)',
        'var(--motion-hover)', 'var(--motion-hover)', '90ms',
      ].join(', '),
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    translate: {
      'default': null,
      ':active': '0 1px',
    },
    outlineOffset: '2px',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.55,
  },
  // A Spinner given no size of its own follows the control it is in, which is what these two
  // variables are for. One passed an explicit size overrides them, and should.
  sm: {
    'height': '28px',
    'paddingInline': '10px',
    'fontSize': 'var(--text-body)',
    '--lnt-spinner-size': '12px',
    '--lnt-spinner-stroke': '1.5px',
  },
  md: {
    'height': '36px',
    'paddingInline': '14px',
    'fontSize': 'var(--text-ui)',
    '--lnt-spinner-size': '14px',
    '--lnt-spinner-stroke': '2px',
  },
  // One gradient shape, three ramps. The stops move on hover rather than the whole declaration,
  // which is what keeps each variant to two readable lines.
  raised: {
    backgroundImage: `linear-gradient(${ramp['--lnt-lit']}, ${ramp['--lnt-shade']})`,
    // Both stops are mixed toward transparent by the variants, so the page reads through the
    // ramp rather than behind it, and the bevel survives because the two stops thin together.
    backdropFilter: {
      'default': 'blur(var(--button-blur)) saturate(150%)',
      '@media (prefers-reduced-transparency: reduce)': 'none',
      '@media (prefers-contrast: more)': 'none',
    },
    boxShadow: {
      'default': 'var(--shadow-raised)',
      ':active': 'var(--shadow-pressed)',
    },
  },
  subtle: {
    'color': 'var(--foreground)',
    '--lnt-lit': {
      'default': 'color-mix(in oklab, var(--accent) var(--button-frost), transparent)',
      ':hover': 'color-mix(in oklab, color-mix(in oklab, var(--accent) 80%, #fff) var(--button-frost), transparent)',
    },
    '--lnt-shade': {
      'default': 'color-mix(in oklab, var(--muted) var(--button-frost), transparent)',
      ':hover': 'color-mix(in oklab, var(--accent) var(--button-frost), transparent)',
    },
  },
  primary: {
    'color': 'var(--foreground)',
    '--lnt-lit': {
      'default': 'color-mix(in oklab, var(--primary) 78%, var(--accent))',
      ':hover': 'color-mix(in oklab, var(--primary) 88%, var(--accent))',
    },
    '--lnt-shade': {
      'default': 'color-mix(in oklab, var(--primary) 72%, var(--recess))',
      ':hover': 'color-mix(in oklab, var(--primary) 80%, var(--recess))',
    },
  },
  destructive: {
    'color': 'var(--foreground)',
    '--lnt-lit': {
      'default': 'color-mix(in oklab, var(--destructive) 74%, var(--accent))',
      ':hover': 'color-mix(in oklab, var(--destructive) 84%, var(--accent))',
    },
    '--lnt-shade': {
      'default': 'color-mix(in oklab, var(--destructive) 68%, var(--recess))',
      ':hover': 'color-mix(in oklab, var(--destructive) 76%, var(--recess))',
    },
  },
  ghost: {
    'color': {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
    },
    '--lnt-lit': 'var(--accent)',
    '--lnt-shade': 'var(--muted)',
    'backgroundColor': {
      'default': 'transparent',
      ':active': 'var(--muted)',
    },
    'backgroundImage': {
      'default': 'none',
      ':hover': `linear-gradient(${ramp['--lnt-lit']}, ${ramp['--lnt-shade']})`,
    },
    'boxShadow': {
      'default': null,
      ':hover': 'var(--shadow-raised)',
      ':active': 'var(--shadow-pressed)',
    },
  },
  // data-tone is an untyped passthrough attribute, not a ButtonProps field.
  ghostDestructive: {
    color: {
      'default': 'var(--destructive)',
      ':hover': 'color-mix(in oklab, var(--destructive) 80%, #fff)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'color-mix(in oklab, var(--destructive) 16%, transparent)',
    },
    backgroundImage: 'none',
  },

  flatBase: {
    translate: {
      'default': null,
      ':active': '0',
    },
  },
  flatSubtle: {
    backgroundColor: {
      'default': 'var(--muted)',
      ':hover': 'var(--accent)',
      ':active': 'var(--recess)',
    },
    backgroundImage: 'none',
    boxShadow: 'var(--hairline)',
  },
  flatPrimary: {
    color: 'var(--primary-foreground)',
    backgroundColor: {
      'default': 'var(--primary)',
      ':hover': 'color-mix(in oklab, var(--primary) 86%, #fff)',
      ':active': 'color-mix(in oklab, var(--primary) 86%, #000)',
    },
    backgroundImage: 'none',
    boxShadow: 'inset 0 0 0 1px color-mix(in oklab, var(--primary) 70%, #fff)',
  },
  flatDestructive: {
    color: '#fff',
    backgroundColor: {
      'default': 'var(--destructive)',
      ':hover': 'color-mix(in oklab, var(--destructive) 86%, #fff)',
      ':active': 'color-mix(in oklab, var(--destructive) 86%, #000)',
    },
    backgroundImage: 'none',
    boxShadow: 'inset 0 0 0 1px color-mix(in oklab, var(--destructive) 70%, #fff)',
  },
  flatGhost: {
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
      ':active': 'var(--muted)',
    },
    backgroundImage: 'none',
    boxShadow: {
      'default': null,
      ':hover': 'var(--hairline)',
    },
  },
});
