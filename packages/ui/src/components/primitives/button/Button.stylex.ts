import { ramp } from '@internal/ramp/Ramp.stylex.ts';
import * as stylex from '@stylexjs/stylex';

// Defined here because this is the file that reads it: a marker used as a style key has to resolve
// in the same module, which is what `@stylexjs/valid-styles` checks.
export const joinedMarker = stylex.defineMarker();

export const styles = stylex.create({
  /**
   * A run of buttons reads as one control, so only the two ends of the run keep a corner. The
   * pseudo-class is the outer key: `@stylexjs/valid-styles` rejects a nested object under a
   * `when.*` key, though the compiler writes it correctly either way.
   */
  joined: {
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
    display: 'inline-flex',
    gap: '6px',
    alignItems: 'center',
    justifyContent: 'center',
    font: 'inherit',
    fontWeight: 500,
    whiteSpace: 'nowrap',
    borderRadius: 'var(--radius-md)',
    // The two ramp stops by name, not `background`.
    transitionProperty: '--burni-lit, --burni-shade, background-color, box-shadow, color, translate',

    // Positional, against the list above. Everything hover touches shares one clock so the wash,
    // the rim and the label read as a single move; the press keeps its own, quicker one.
    transitionDuration: {
      'default': [
        'var(--motion-hover)',
        'var(--motion-hover)',
        'var(--motion-hover)',
        'var(--motion-hover)',
        'var(--motion-hover)',
        '90ms',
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
    translate: '-50% -50%',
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
    backgroundImage: `linear-gradient(${ramp['--burni-lit']}, ${ramp['--burni-shade']})`,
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
    '--burni-lit': {
      'default': 'color-mix(in oklab, var(--accent) var(--button-frost), transparent)',
      ':hover': 'color-mix(in oklab, color-mix(in oklab, var(--accent) 80%, #fff) var(--button-frost), transparent)',
    },
    '--burni-shade': {
      'default': 'color-mix(in oklab, var(--muted) var(--button-frost), transparent)',
      ':hover': 'color-mix(in oklab, var(--accent) var(--button-frost), transparent)',
    },
  },
  primary: {
    'color': 'var(--foreground)',
    '--burni-lit': {
      'default': 'color-mix(in oklab, var(--primary) 78%, var(--accent))',
      ':hover': 'color-mix(in oklab, var(--primary) 88%, var(--accent))',
    },
    '--burni-shade': {
      'default': 'color-mix(in oklab, var(--primary) 72%, var(--recess))',
      ':hover': 'color-mix(in oklab, var(--primary) 80%, var(--recess))',
    },
  },
  destructive: {
    'color': 'var(--foreground)',
    '--burni-lit': {
      'default': 'color-mix(in oklab, var(--destructive) 74%, var(--accent))',
      ':hover': 'color-mix(in oklab, var(--destructive) 84%, var(--accent))',
    },
    '--burni-shade': {
      'default': 'color-mix(in oklab, var(--destructive) 68%, var(--recess))',
      ':hover': 'color-mix(in oklab, var(--destructive) 76%, var(--recess))',
    },
  },
  ghost: {
    'color': {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
    },
    '--burni-lit': 'var(--accent)',
    '--burni-shade': 'var(--muted)',
    'backgroundColor': {
      'default': 'transparent',
      ':active': 'var(--muted)',
    },
    'backgroundImage': {
      'default': 'none',
      ':hover': `linear-gradient(${ramp['--burni-lit']}, ${ramp['--burni-shade']})`,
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
      'default': 'var(--destructive-text)',
      ':hover': 'color-mix(in oklab, var(--destructive-text) 80%, #fff)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'color-mix(in oklab, var(--destructive) 16%, transparent)',
    },
    backgroundImage: 'none',
  },

  flatBase: {
    backdropFilter: 'none',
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
