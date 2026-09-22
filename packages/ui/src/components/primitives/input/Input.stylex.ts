import * as stylex from '@stylexjs/stylex';

// Everything a field shares with Autocomplete is in internal/field. This is the rest.
export const styles = stylex.create({
  // For a path, a model id, a session id: a literal is read character by character.
  literal: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
  },
  mark: {
    display: 'flex',
    flex: 'none',
    color: 'var(--faint)',
  },
  clear: {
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
  },
});
