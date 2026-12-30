import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // A title, not a label, so it is not uppercased.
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
    marginBottom: '12px',
  },
});
