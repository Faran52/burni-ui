import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  label: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
  },
  // Tabular, because a row of cards reads as a row only if the figures sit on the same grid.
  value: {
    marginTop: '5px',
    marginBottom: 0,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-metric)',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--foreground)',
  },
  hint: {
    marginTop: '3px',
    marginBottom: 0,
    fontSize: 'var(--text-body)',
    color: 'var(--muted-foreground)',
  },
});
