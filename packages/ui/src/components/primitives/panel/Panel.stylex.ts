import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // The one level above the eyebrow: a title, not a label, so it is not uppercased.
  heading: {
    marginTop: 0,
    marginInline: 0,
    fontSize: 'var(--text-ui)',
    fontWeight: 600,
    color: 'var(--foreground-2)',
  },
  title: {
    marginBottom: '13px',
  },
});
