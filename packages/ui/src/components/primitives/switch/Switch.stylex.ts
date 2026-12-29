import * as stylex from '@stylexjs/stylex';

// Registered, not merely declared.
export const vars = stylex.defineVars({
  '--burni-switch-x': stylex.types.length('0px'),
});

export const styles = stylex.create({
  // A true capsule, so it opts out of the global corner.
  track: {
    position: 'relative',
    flex: 'none',
    width: '40px',
    height: '20px',
    borderRadius: '999px',
    transition: {
      'default': 'background-color var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '2px',
  },
  // `data-state` is the machine's own attribute; the travel animation reads both ends off it.
  checkable: {
    [vars['--burni-switch-x']]: {
      'default': '0px',
      ':is([data-state="checked"])': '12px',
    },
    backgroundColor: {
      'default': 'var(--sink)',
      ':is([data-state="checked"])': 'var(--primary)',
    },
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':is([data-state="checked"])':
        'inset 0 1px 2px rgb(0 0 0 / .18), inset 0 0 0 1px rgb(255 255 255 / .12)',
    },
  },
  trackCheckedFlat: {
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':is([data-state="checked"])': 'inset 0 0 0 1px color-mix(in oklab, var(--primary) 70%, #fff)',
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
    backgroundColor: {
      'default': 'var(--muted-foreground)',
      ':is([data-state="checked"])': 'color-mix(in oklab, #fff 86%, var(--primary))',
    },
    borderRadius: '999px',
    boxShadow: 'var(--shadow-thumb)',
    transformOrigin: 'left center',
    translate: `${vars['--burni-switch-x']} 0`,
    transition: {
      'default': 'background-color var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  root: {
    position: 'relative',
    display: 'inline-flex',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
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
    color: 'var(--muted-foreground)',
  },
});
