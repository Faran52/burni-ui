import { ramp } from '@internal/ramp/Ramp.stylex.ts';
import * as stylex from '@stylexjs/stylex';

// On the input, which is a sibling of the box rather than a child: the machine marks the box
// aria-hidden, and an input inside it leaves the whole control out of the accessibility tree.
export const inputMarker = stylex.defineMarker();

// The ring of `reset.focusRing`, for a box that never has the focus itself.
const ringIn = stylex.keyframes({
  from: {
    outlineColor: 'transparent',
    outlineOffset: '6px',
  },
});

export const styles = stylex.create({
  // A run of related checkboxes, and the indent that says which ones a parent governs.
  group: {
    display: 'grid',
    gap: '10px',
  },
  groupChildren: {
    marginInlineStart: '25px',
  },
  root: {
    // The input is absolute and a sibling of the box now, so the root is what bounds it. Without
    // this it resolves against the nearest positioned ancestor, which is the card around it.
    'position': 'relative',
    'display': 'inline-flex',
    'gap': '9px',
    'alignItems': 'flex-start',
    'cursor': 'pointer',
    'userSelect': 'none',
    'WebkitTapHighlightColor': 'transparent',
    '--burni-checkbox-box-shadow': {
      'default': 'initial',
      ':hover': 'var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .26)',
      ':active': 'var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .32), inset 0 0 0 16px rgb(var(--veil) / .07)',
    },
    '--burni-checkbox-press': {
      'default': 'initial',
      ':active': 'brightness(.86)',
    },
    '--burni-checkbox-label-color': {
      'default': 'initial',
      ':hover': 'var(--foreground)',
    },
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  sm: {
    '--burni-check-size': '14px',
  },
  md: {
    '--burni-check-size': '16px',
  },
  box: {
    position: 'relative',
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: 'var(--burni-check-size, 16px)',
    height: 'var(--burni-check-size, 16px)',
    marginBlockStart: '1px',
    backgroundColor: 'var(--sink)',
    // Declared here rather than only when ticked, and transparent until then: the registered stops
    // start at `#0000`.
    backgroundImage: `linear-gradient(${ramp['--burni-lit']}, ${ramp['--burni-shade']})`,
    borderRadius: 'var(--radius-xs)',
    boxShadow: 'var(--burni-checkbox-box-shadow, var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .18))',
    transitionProperty: '--burni-lit, --burni-shade, background-color, box-shadow, filter',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    outline: {
      default: 'none',
      [stylex.when.siblingBefore(':focus-visible', inputMarker)]:
        '2px solid color-mix(in oklab, var(--ring) 75%, transparent)',
    },
    outlineOffset: '2px',
    animationName: {
      default: null,
      [stylex.when.siblingBefore(':focus-visible', inputMarker)]: ringIn,
    },
    animationDuration: {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    animationTimingFunction: 'var(--motion-pop-ease)',
  },
  // Only the stops move. The gradient itself is on the box and is transparent until this runs.
  boxActive: {
    '--burni-lit': 'color-mix(in oklab, var(--primary) 78%, #2f3338)',
    '--burni-shade': 'color-mix(in oklab, var(--primary) 72%, #0d1116)',
    'boxShadow': 'var(--shadow-mark)',
    'filter': 'var(--burni-checkbox-press, none)',
  },
  boxInvalid: {
    boxShadow: 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
  },
  input: {
    position: 'absolute',
    inset: 0,
    margin: 0,
    cursor: 'pointer',
    opacity: 0,
  },
  mark: {
    width: '100%',
    height: '100%',
    color: '#fff',
    pointerEvents: 'none',
  },
  label: {
    fontSize: 'var(--text-body)',
    lineHeight: 1.45,
    color: 'var(--burni-checkbox-label-color, var(--foreground-2))',
    transition: {
      'default': 'color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  detail: {
    display: 'block',
    marginBlockStart: '2px',
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
  },
  // The tick and the dash are drawn by Icon, which renders them, so the reveal is a style handed to
  // it rather than a rule written about its insides. It fades out, and goes back to its start unseen.
  markTick: {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    // The path carries `pathLength="1"`, so SVG reports it as one unit long however the shape is
    // drawn and these numbers cannot be a guess at its real length, which is what they were.
    strokeDasharray: '1 2',
    strokeDashoffset: 1,
    opacity: 0,
    transition: {
      'default': 'opacity var(--motion-state), stroke-dashoffset 0s var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  markTickOn: {
    strokeDashoffset: 0,
    opacity: 1,
    transition: {
      'default': 'stroke-dashoffset var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  markDash: {
    fill: 'currentColor',
    transformOrigin: 'center',
    scale: '0 1',
    opacity: 0,
    transition: {
      'default': 'opacity var(--motion-state), scale 0s var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  markDashOn: {
    scale: '1 1',
    opacity: 1,
    transition: {
      'default': 'scale var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
});
