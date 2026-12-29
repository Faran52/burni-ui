import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Sticky keeps its own place in the page, so it never covers the end of the content.
  root: {
    position: 'sticky',
    bottom: 0,
    zIndex: 30,
    marginBlockStart: 'auto',
    paddingBlockEnd: 'env(safe-area-inset-bottom, 0px)',
  },
  list: {
    display: 'flex',
    gap: '4px',
    padding: '4px',
    margin: 0,
    listStyleType: 'none',
  },
  item: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  link: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
    alignItems: 'center',
    justifyContent: 'center',
    height: '48px',
    paddingInline: '4px',
    fontSize: 'var(--text-figure)',
    fontWeight: 500,
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
      ':active': 'var(--foreground)',
    },
    textDecorationLine: 'none',
    borderRadius: 'var(--radius-md)',
    outlineOffset: '-2px',
    transition: {
      'default': 'color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  linkCurrent: {
    color: 'var(--primary-text)',
  },
  icon: {
    display: 'flex',
    flex: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    height: '20px',
  },
  label: {
    maxWidth: '100%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
});
