import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  heading: {
    marginTop: 0,
    marginInline: 0,
    marginBottom: '12px',
    fontSize: 'var(--text-ui)',
    fontWeight: 600,
    overflowWrap: 'break-word',
    color: 'var(--foreground)',
  },
  h2: {
    fontSize: 'var(--text-value)',
  },
  title: {
    display: 'block',
    marginTop: 0,
    marginInline: 0,
    marginBottom: '12px',
    fontSize: 'var(--text-body)',
    fontWeight: 500,
    overflowWrap: 'break-word',
    color: 'var(--muted-foreground)',
  },
});
