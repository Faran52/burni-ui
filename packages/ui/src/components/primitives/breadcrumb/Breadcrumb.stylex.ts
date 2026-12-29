import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  list: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    alignItems: 'center',
    padding: 0,
    margin: 0,
    fontSize: 'var(--text-body)',
    listStyleType: 'none',
  },
  crumb: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
    minWidth: 0,
  },
  link: {
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
    },
    textDecorationLine: {
      'default': 'none',
      ':hover': 'underline',
    },
    textUnderlineOffset: '2px',
    borderRadius: 'var(--radius-xs)',
    outlineOffset: '2px',
  },
  still: {
    color: 'var(--muted-foreground)',
  },
  current: {
    color: 'var(--foreground)',
  },
  separator: {
    display: 'flex',
    flex: 'none',
    color: 'var(--dim)',
  },
  truncate: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
});
