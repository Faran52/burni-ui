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
});
