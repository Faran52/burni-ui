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
  trailing: {
    display: 'flex',
    flex: 'none',
    gap: '4px',
    alignItems: 'center',
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
  },
  // Its place is kept while there is nothing to clear, so the text never changes its width.
  clear: {
    'display': 'grid',
    'flex': 'none',
    'placeItems': 'center',
    'width': '26px',
    'height': '26px',
    'margin': '-5px',
    '--disc': {
      'default': 'var(--faint)',
      ':hover': 'var(--muted-foreground)',
      ':active': 'var(--foreground)',
    },
    'borderRadius': '999px',
    'outlineOffset': '-4px',
    'visibility': {
      'default': 'visible',
      ':disabled': 'hidden',
    },
    'opacity': {
      'default': 1,
      ':disabled': 0,
    },
    'scale': {
      'default': '1',
      ':disabled': '.8',
    },
    'transition': {
      'default': 'opacity var(--motion-state), scale var(--motion-state), visibility var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  disc: {
    display: 'grid',
    placeItems: 'center',
    width: '16px',
    height: '16px',
    color: 'var(--background)',
    backgroundColor: 'var(--disc)',
    borderRadius: '999px',
    transition: {
      'default': 'background-color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  cross: {
    strokeWidth: '3',
  },
});
