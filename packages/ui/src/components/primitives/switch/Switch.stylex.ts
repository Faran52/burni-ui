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
  // A true capsule, so it opts out of the global corner. CSS owns both rest positions and the
  // script only animates between them: a switch rendered checked sits right before anything runs.
  track: {
    position: 'relative',
    flex: 'none',
    width: '52px',
    height: '24px',
    backgroundColor: 'var(--sink)',
    borderRadius: '999px',
    boxShadow: 'var(--sink-edge)',
    transition: {
      'default': 'background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '2px',
  },
  trackChecked: {
    [vars['--lnt-switch-x']]: '20px',
    backgroundColor: 'var(--primary)',
    boxShadow: 'inset 0 1px 2px rgb(0 0 0 / .18), inset 0 0 0 1px rgb(255 255 255 / .12)',
  },
  trackCheckedFlat: {
    boxShadow: 'inset 0 0 0 1px color-mix(in oklab, var(--primary) 70%, #fff)',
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
    width: '28px',
    height: '20px',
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
