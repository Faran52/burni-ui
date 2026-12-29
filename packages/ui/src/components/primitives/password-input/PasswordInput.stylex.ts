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
  reveal: {
    display: 'flex',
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
