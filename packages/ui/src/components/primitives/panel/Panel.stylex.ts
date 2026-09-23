import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // A title, not a label, so it is not uppercased.
  heading: {
    marginTop: 0,
    marginInline: 0,
    fontSize: 'var(--text-ui)',
    fontWeight: 600,
    color: 'var(--foreground-2)',
  },
  h2: {
    fontSize: 'var(--text-value)',
  },
  title: {
    marginBottom: '13px',
  },
});
