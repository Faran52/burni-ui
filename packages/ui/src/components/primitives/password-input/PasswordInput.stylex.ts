import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // The dots are a font decision, not a type decision: the same box has to hold a revealed
  // password too, and that is prose.
  control: {
    letterSpacing: {
      'default': 'normal',
      ':is([data-state="hidden"])': '.08em',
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
});
