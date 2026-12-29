import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Spacing the dots, not a monospace font: the same box has to hold a revealed password.
  control: {
    'letterSpacing': {
      'default': 'normal',
      ':is([data-state="hidden"])': '.08em',
    },
    '::placeholder': {
      letterSpacing: 'normal',
    },
  },
  eye: {
    display: 'flex',
    gridRowStart: '1',
    gridColumnStart: '1',
    transition: {
      'default': 'opacity var(--motion-state), scale var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  eyeAway: {
    opacity: 0,
    scale: '.9',
  },
  reveal: {
    display: 'grid',
    flex: 'none',
    padding: '2px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
    },
    borderRadius: 'var(--radius-xs)',
    outlineOffset: '1px',
  },
  revealReadOnly: {
    color: 'var(--faint)',
    backgroundColor: 'transparent',
    cursor: 'default',
  },
});
