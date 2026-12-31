import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  label: {
    fontSize: 'var(--text-figure)',
    fontWeight: 500,
    overflowWrap: 'break-word',
    color: 'var(--muted-foreground)',
  },
  body: {
    marginTop: '6px',
  },
  content: {
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-body)',
    lineHeight: 1.6,
    overflowWrap: 'break-word',
    whiteSpace: 'normal',
  },
});
