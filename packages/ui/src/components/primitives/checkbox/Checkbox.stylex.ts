import * as stylex from '@stylexjs/stylex';

import { ramp } from '../../internal/ramp/Ramp.stylex.ts';

// On the input. `when.descendant` compiles to `:has(.marker:focus-visible)`, so without this the
// box has a focus ring that can never match anything.
export const inputMarker = stylex.defineMarker();

export const styles = stylex.create({
  // A run of related checkboxes, and the indent that says which ones a parent governs.
  group: {
    display: 'grid',
    gap: '10px',
  },
  groupChildren: {
    display: 'grid',
    gap: '10px',
    marginInlineStart: '25px',
  },
  root: {
    'display': 'inline-flex',
    'gap': '9px',
    'alignItems': 'flex-start',
    'cursor': 'pointer',
    'userSelect': 'none',
    '--lnt-checkbox-box-shadow': {
      'default': 'initial',
      ':hover': 'var(--sink-edge), inset 0 0 0 1px rgb(255 255 255 / .12)',
    },
    '--lnt-checkbox-label-color': {
      'default': 'initial',
      ':hover': 'var(--foreground)',
    },
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  sm: {
    '--lnt-check-size': '14px',
  },
  md: {
    '--lnt-check-size': '16px',
  },
  box: {
    'position': 'relative',
    'display': 'grid',
    'flex': 'none',
    'placeItems': 'center',
    'width': 'var(--lnt-check-size, 16px)',
    'height': 'var(--lnt-check-size, 16px)',
    'marginBlockStart': '1px',
    'backgroundColor': 'var(--sink)',
    /*
     * Declared here rather than only when ticked, and transparent until then: the registered
     * stops start at `#0000`. `background-image` animates discretely, so a box that gains its
     * gradient on being ticked swaps to it at the halfway point, while a box that always has one
     * and moves its two stops fades. Same reason the stops are named in the transition below and
     * `background` is not.
     */
    'backgroundImage': `linear-gradient(${ramp['--lnt-lit']}, ${ramp['--lnt-shade']})`,
    'borderRadius': 'var(--radius-xs)',
    'boxShadow': 'var(--lnt-checkbox-box-shadow, var(--sink-edge))',
    'transitionProperty': '--lnt-lit, --lnt-shade, background-color, box-shadow',
    'transitionDuration': {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    'transitionTimingFunction': 'var(--motion-ease)',
    '--lnt-check-dash-offset': 1,
    '--lnt-check-rect-scale': 0,
    'outline': {
      default: 'none',
      [stylex.when.descendant(':focus-visible', inputMarker)]: '2px solid var(--ring)',
    },
    'outlineOffset': '2px',
  },
  // Only the stops move. The gradient itself is on the box and is transparent until this runs.
  boxActive: {
    '--lnt-lit': 'color-mix(in oklab, var(--primary) 78%, var(--accent))',
    '--lnt-shade': 'color-mix(in oklab, var(--primary) 72%, var(--recess))',
    'boxShadow': 'var(--shadow-mark)',
  },
  boxCheckedMark: {
    '--lnt-check-dash-offset': '0',
  },
  boxIndeterminateMark: {
    '--lnt-check-rect-scale': '1',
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
    color: 'var(--lnt-checkbox-label-color, var(--foreground-2))',
  },
  detail: {
    display: 'block',
    marginBlockStart: '2px',
    fontSize: 'var(--text-figure)',
    color: 'var(--faint)',
  },
  /*
   * The tick and the dash are drawn by Icon, which renders them, so the reveal is a style handed
   * to it rather than a rule written about its insides. They are two shapes because they are two
   * states: the tick is stroked and draws itself on, the dash is filled and widens from nothing.
   */
  markTick: {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    /*
     * The path carries `pathLength="1"`, so SVG reports it as one unit long however the shape is
     * drawn and these numbers cannot be a guess at its real length, which is what they were.
     *
     * A dash of 1 and a gap of 2, not a bare 1. A bare 1 is dash 1 gap 1, and hiding it puts the
     * end of the path exactly on a dash boundary: the spec renders a zero-length dash under a
     * round linecap as a full circle, so unchecking left a dot behind. A gap wider than the path
     * has no boundary to land on, and a dash of exactly 1 keeps the draw spanning the whole
     * transition rather than finishing early.
     */
    strokeDasharray: '1 2',
    strokeDashoffset: 'var(--lnt-check-dash-offset, 1)',
    transition: {
      'default': 'stroke-dashoffset 180ms var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  markDash: {
    fill: 'currentColor',
    transformOrigin: 'center',
    scale: 'var(--lnt-check-rect-scale, 0) 1',
    transition: {
      'default': 'scale 180ms var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
});
