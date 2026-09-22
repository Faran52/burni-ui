import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
    flex: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'var(--muted)',
    borderRadius: '999px',
    boxShadow: 'var(--hairline)',
    userSelect: 'none',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  fallback: {
    fontWeight: 500,
    color: 'var(--muted-foreground)',
    textTransform: 'uppercase',
    letterSpacing: '.02em',
    whiteSpace: 'nowrap',
  },
  sm: {
    width: '20px',
    height: '20px',
    fontSize: 'var(--text-eyebrow)',
  },
  md: {
    width: '28px',
    height: '28px',
    fontSize: 'var(--text-figure)',
  },
  lg: {
    width: '40px',
    height: '40px',
    fontSize: 'var(--text-ui)',
  },
});
