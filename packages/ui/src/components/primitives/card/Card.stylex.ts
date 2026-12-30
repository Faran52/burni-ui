import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // A sheet of frost, not the slab a dialog gets: 22px at 62%, because a form on full vibrancy is
  // mud.
  root: {
    position: 'relative',
    minWidth: 0,
    // Undoes the button reset: a Card borrows it to be clickable, but it is a surface holding
    // arbitrary content, and user-select inherits into every figure and field inside it.
    userSelect: 'auto',
    cursor: 'auto',
    padding: '16px',
    backgroundColor: {
      'default': 'color-mix(in oklab, var(--card) var(--card-frost, 62%), transparent)',
      '@media (prefers-reduced-transparency: reduce)': 'var(--card)',
    },
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-card)',
    backdropFilter: {
      'default': 'blur(var(--card-blur, 22px)) saturate(190%)',
      '@media (prefers-reduced-transparency: reduce)': 'none',
    },
  },
  flat: {
    backgroundColor: 'var(--card)',
    boxShadow: 'var(--hairline)',
    backdropFilter: 'none',
  },
  interactive: {
    display: 'block',
    color: 'inherit',
    textDecoration: 'none',
    cursor: 'pointer',
    backgroundColor: {
      'default': 'color-mix(in oklab, var(--card) var(--card-frost, 62%), transparent)',
      ':hover': 'color-mix(in oklab, var(--popover) 72%, transparent)',
      ':active': 'color-mix(in oklab, var(--muted) 94%, transparent)',
    },
    boxShadow: {
      'default': 'var(--shadow-card)',
      ':hover': 'var(--shadow-card-lift)',
      ':active': 'var(--shadow-card-press)',
    },
    scale: {
      'default': '1',
      ':active': '.99',
    },
    transitionProperty: 'background-color, box-shadow, scale',
    // Down at once under the hand, and back on the clock of the wash.
    transitionDuration: {
      'default': 'var(--motion-hover)',
      ':active': 'calc(var(--motion-fast) / 2)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    outlineWidth: {
      'default': 0,
      ':focus-visible': '2px',
    },
    outlineStyle: {
      'default': 'none',
      ':focus-visible': 'solid',
    },
    outlineColor: {
      'default': null,
      ':focus-visible': 'var(--ring)',
    },
    outlineOffset: '2px',
  },
  // A button shrinks to its text and centres it; a card does neither.
  button: {
    width: '100%',
    textAlign: 'start',
  },
  interactiveFlat: {
    backgroundColor: {
      'default': 'var(--card)',
      ':hover': 'var(--accent)',
      ':active': 'var(--muted)',
    },
    boxShadow: {
      'default': 'var(--hairline)',
      ':hover': 'inset 0 0 0 1px var(--raised)',
      ':active': 'inset 0 0 0 1px var(--raised)',
    },
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.42,
  },
  title: {
    marginBottom: '12px',
    fontSize: 'var(--text-figure)',
    fontWeight: 600,
    color: 'var(--muted-foreground)',
    textTransform: 'uppercase',
    letterSpacing: '.07em',
  },
  head: {
    display: 'flex',
    gap: '9px',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
});
