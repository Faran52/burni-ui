import * as stylex from '@stylexjs/stylex';

/**
 * Registered, not merely declared. An unregistered custom property is an untyped token with
 * nothing to interpolate between, so the travel jumps to its end value in one frame. The
 * generated rule inherits, which is what lets the thumb read a value the track sets.
 */
export const vars = stylex.defineVars({
  '--lnt-switch-x': stylex.types.length('0px'),
});

export const styles = stylex.create({
  /*
   * A true capsule, so it opts out of the global corner. CSS owns both rest positions and the
   * script only animates between them: a switch rendered checked sits right before anything runs.
   *
   * 40 by 20, down from the 52 by 24 the mocks drew. A 2px inset all round and a thumb clearly
   * wider than it is tall are the proportions that mattered and they hold; the travel is
   * whatever is left. The thumb also takes more of the track than the mock gave it, 60% of the
   * width rather than 54%, because a knob that nearly fills its track is what reads as a switch
   * rather than as a dot on a rail.
   */
  track: {
    position: 'relative',
    flex: 'none',
    width: '40px',
    height: '20px',
    borderRadius: '999px',
    transition: {
      'default': 'background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '2px',
  },
  // Keyed off the attribute rather than a second class, because the travel animation measures
  // both ends by flipping it, and a class it cannot toggle would leave it with one end.
  checkable: {
    [vars['--lnt-switch-x']]: {
      'default': '0px',
      ':is([data-checked])': '12px',
    },
    backgroundColor: {
      'default': 'var(--sink)',
      ':is([data-checked])': 'var(--primary)',
    },
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':is([data-checked])':
        'inset 0 1px 2px rgb(0 0 0 / .18), inset 0 0 0 1px rgb(255 255 255 / .12)',
    },
  },
  trackCheckedFlat: {
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':is([data-checked])': 'inset 0 0 0 1px color-mix(in oklab, var(--primary) 70%, #fff)',
    },
  },
  trackDisabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  // It stretches toward the direction of travel, which is why the origin is the leading edge
  // rather than the centre: macOS grows the thing under the finger along the drag axis.
  thumb: {
    position: 'absolute',
    insetInlineStart: '2px',
    top: '2px',
    width: '24px',
    height: '16px',
    backgroundColor: 'var(--muted-foreground)',
    borderRadius: '999px',
    boxShadow: 'var(--shadow-thumb)',
    transformOrigin: 'left center',
    translate: `${vars['--lnt-switch-x']} 0`,
    transition: {
      'default': 'background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  thumbChecked: {
    backgroundColor: 'color-mix(in oklab, #fff 86%, var(--primary))',
  },
  label: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground-2)',
    cursor: 'pointer',
  },
  reason: {
    fontSize: 'var(--text-figure)',
    color: 'var(--faint)',
  },
});
