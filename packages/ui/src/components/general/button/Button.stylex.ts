import { ramp } from '@internal/ramp/Ramp.stylex.ts';
import * as stylex from '@stylexjs/stylex';

// Defined here because this is the file that reads it: a marker used as a style key has to resolve
// in the same module, which is what `@stylexjs/valid-styles` checks.
export const joinedMarker = stylex.defineMarker();

const SPOT = 'circle 4rem at var(--burni-x, 50%) var(--burni-y, 50%)';
const GLOW = `radial-gradient(${SPOT}, ${ramp['--burni-glow']}, transparent)`;

export const styles = stylex.create({
  /**
   * A run of buttons reads as one control, so only the two ends of the run keep a corner. The
   * pseudo-class is the outer key: `@stylexjs/valid-styles` rejects a nested object under a
   * `when.*` key, though the compiler writes it correctly either way.
   */
  joined: {
    // A run settles as one, or a gap opens beside the button that is held.
    scale: {
      'default': null,
      ':active': {
        default: '.985',
        [stylex.when.ancestor('[data-joined]', joinedMarker)]: '1',
      },
    },
    // Over the next button, which would cover that side of the ring.
    zIndex: {
      'default': null,
      ':focus-visible': {
        default: null,
        [stylex.when.ancestor('[data-joined]', joinedMarker)]: 1,
      },
    },
    borderStartStartRadius: {
      'default': null,
      [stylex.when.ancestor('[data-joined]', joinedMarker)]: 0,
      ':first-child': {
        default: null,
        [stylex.when.ancestor('[data-joined]', joinedMarker)]: 'var(--radius-md)',
      },
    },
    borderEndEndRadius: {
      'default': null,
      [stylex.when.ancestor('[data-joined]', joinedMarker)]: 0,
      ':last-child': {
        default: null,
        [stylex.when.ancestor('[data-joined]', joinedMarker)]: 'var(--radius-md)',
      },
    },
    borderEndStartRadius: {
      'default': null,
      [stylex.when.ancestor('[data-joined]', joinedMarker)]: 0,
      ':first-child': {
        default: null,
        [stylex.when.ancestor('[data-joined="horizontal"]', joinedMarker)]: 'var(--radius-md)',
      },
      ':last-child': {
        default: null,
        [stylex.when.ancestor('[data-joined="vertical"]', joinedMarker)]: 'var(--radius-md)',
      },
    },
    borderStartEndRadius: {
      'default': null,
      [stylex.when.ancestor('[data-joined]', joinedMarker)]: 0,
      ':first-child': {
        default: null,
        [stylex.when.ancestor('[data-joined="vertical"]', joinedMarker)]: 'var(--radius-md)',
      },
      ':last-child': {
        default: null,
        [stylex.when.ancestor('[data-joined="horizontal"]', joinedMarker)]: 'var(--radius-md)',
      },
    },
  },
  base: {
    position: 'relative',
    boxSizing: 'border-box',
    display: 'inline-flex',
    gap: '6px',
    alignItems: 'center',
    justifyContent: 'center',
    font: 'inherit',
    fontWeight: 500,
    textDecorationLine: 'none',
    whiteSpace: 'nowrap',
    borderRadius: 'var(--radius-md)',
    // The two ramp stops by name, not `background`.
    transitionProperty: '--burni-lit, --burni-shade, --burni-glow, background-color, box-shadow, color, opacity, scale',
    // Down at once under the hand, and back on the clock of the wash.
    transitionDuration: {
      'default': 'var(--motion-hover)',
      ':active': 'calc(var(--motion-fast) / 2)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    outlineOffset: '2px',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .55)',
  },
  /**
   * A Spinner given no size of its own follows the control it is in, which is what these two
   * variables are for. One passed an explicit size overrides them, and should.
   * A small button has no room for both, so the spinner stands over the label rather than beside
   * it: the label keeps its space and the button never changes width mid-press.
   */
  busyCentred: {
    position: 'absolute',
    insetInlineStart: '50%',
    top: '50%',
    display: 'flex',
    translate: '-50% -50%',
    transition: {
      'default': 'opacity var(--motion-state), visibility var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  busyEnter: {
    opacity: {
      'default': 1,
      '@starting-style': 0,
    },
  },
  busyLeft: {
    visibility: 'hidden',
    opacity: 0,
  },
  label: {
    display: 'flex',
    flexGrow: 1,
    gap: 'inherit',
    alignItems: 'inherit',
    justifyContent: 'inherit',
    minWidth: 0,
    transition: {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  // Not `visibility`, which would take the button's accessible name with it.
  busyHidden: {
    opacity: 0,
  },
  sm: {
    'height': '28px',
    'paddingInline': '10px',
    'fontSize': 'var(--text-body)',
    '--burni-spinner-ink': 'currentColor',
    '--burni-spinner-size': '12px',
    '--burni-spinner-stroke': '1.5px',
  },
  md: {
    'height': '36px',
    'paddingInline': '14px',
    'fontSize': 'var(--text-ui)',
    '--burni-spinner-ink': 'currentColor',
    '--burni-spinner-size': '14px',
    '--burni-spinner-stroke': '2px',
  },
  // One gradient shape, three ramps. The stops move on hover rather than the whole declaration,
  // which is what keeps each variant to two readable lines.
  raised: {
    backgroundImage: `${GLOW}, linear-gradient(${ramp['--burni-lit']}, ${ramp['--burni-shade']})`,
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
    '--burni-glow': {
      'default': 'transparent',
      ':hover': {
        'default': 'rgb(255 255 255 / .18)',
        '@media (prefers-reduced-motion: reduce)': 'transparent',
      },
    },
    '--burni-lit': {
      'default': 'color-mix(in oklab, var(--accent) var(--button-frost), transparent)',
      ':hover':
        'color-mix(in oklab, color-mix(in oklab, var(--accent) 80%, var(--lift)) var(--button-frost), transparent)',
      ':active': 'color-mix(in oklab, color-mix(in oklab, var(--accent) 94%, #000) var(--button-frost), transparent)',
    },
    '--burni-shade': {
      'default': 'color-mix(in oklab, var(--muted) var(--button-frost), transparent)',
      ':hover': 'color-mix(in oklab, var(--accent) var(--button-frost), transparent)',
      ':active': 'color-mix(in oklab, color-mix(in oklab, var(--muted) 96%, #000) var(--button-frost), transparent)',
    },
  },
  // Never lighter than the accent itself, which white text only just clears.
  primary: {
    'color': 'var(--primary-foreground)',
    '--burni-glow': {
      'default': 'transparent',
      ':hover': {
        'default': 'var(--primary)',
        '@media (prefers-reduced-motion: reduce)': 'transparent',
      },
    },
    '--burni-lit': {
      'default': 'var(--primary)',
      ':hover': 'color-mix(in oklab, var(--primary) 94%, #000)',
      ':active': 'color-mix(in oklab, var(--primary) 86%, #000)',
    },
    '--burni-shade': {
      'default': 'color-mix(in oklab, var(--primary) 88%, #000)',
      ':hover': 'color-mix(in oklab, var(--primary) 82%, #000)',
      ':active': 'color-mix(in oklab, var(--primary) 78%, #000)',
    },
  },
  destructive: {
    'color': '#fff',
    '--burni-glow': {
      'default': 'transparent',
      ':hover': {
        'default': 'var(--destructive)',
        '@media (prefers-reduced-motion: reduce)': 'transparent',
      },
    },
    '--burni-lit': {
      'default': 'var(--destructive)',
      ':hover': 'color-mix(in oklab, var(--destructive) 94%, #000)',
      ':active': 'color-mix(in oklab, var(--destructive) 86%, #000)',
    },
    '--burni-shade': {
      'default': 'color-mix(in oklab, var(--destructive) 88%, #000)',
      ':hover': 'color-mix(in oklab, var(--destructive) 82%, #000)',
      ':active': 'color-mix(in oklab, var(--destructive) 78%, #000)',
    },
  },
  ghost: {
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
      ':active': 'var(--muted)',
    },
  },
  // data-tone is an untyped passthrough attribute, not a ButtonProps field.
  ghostDestructive: {
    color: {
      'default': 'var(--destructive-text)',
      ':hover': 'color-mix(in oklab, var(--destructive-text) 80%, var(--lift))',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'color-mix(in oklab, var(--destructive) 16%, transparent)',
      ':active': 'color-mix(in oklab, var(--destructive) 26%, transparent)',
    },
  },

  flatBase: {
    scale: '1',
    backdropFilter: 'none',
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
      ':hover': 'color-mix(in oklab, var(--primary) 94%, #000)',
      ':active': 'color-mix(in oklab, var(--primary) 86%, #000)',
    },
    backgroundImage: 'none',
    boxShadow: 'inset 0 0 0 1px color-mix(in oklab, var(--primary) 70%, #fff)',
  },
  flatDestructive: {
    color: '#fff',
    backgroundColor: {
      'default': 'color-mix(in oklab, var(--destructive) 90%, #000)',
      ':hover': 'color-mix(in oklab, var(--destructive) 84%, #000)',
      ':active': 'color-mix(in oklab, var(--destructive) 78%, #000)',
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
