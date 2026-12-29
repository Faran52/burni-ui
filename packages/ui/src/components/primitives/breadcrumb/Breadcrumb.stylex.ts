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
    textDecorationLine: 'underline',
    textDecorationColor: {
      'default': 'transparent',
      ':hover': 'color-mix(in oklab, currentColor 45%, transparent)',
    },
    textUnderlineOffset: '3px',
    transitionProperty: 'color, text-decoration-color',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    borderRadius: 'var(--radius-xs)',
    outlineOffset: '2px',
  },
  still: {
    color: 'var(--muted-foreground)',
  },
  current: {
    fontWeight: 500,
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
