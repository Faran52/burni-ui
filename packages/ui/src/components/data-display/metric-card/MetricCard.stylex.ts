import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  label: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
    fontSize: 'var(--text-figure)',
    fontWeight: 500,
    overflowWrap: 'anywhere',
    color: 'var(--muted-foreground)',
  },
  icon: {
    display: 'flex',
  },
  // Tabular, because a row of cards reads as a row only if the figures sit on the same grid.
  value: {
    marginTop: '5px',
    marginBottom: 0,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-metric)',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'break-word',
    color: 'var(--foreground)',
  },
  // A line of text cannot be moved; a box can.
  figure: {
    display: 'inline-block',
    maxWidth: '100%',
    verticalAlign: 'top',
  },
  hint: {
    marginTop: '3px',
    marginBottom: 0,
    fontSize: 'var(--text-body)',
    overflowWrap: 'break-word',
    color: 'var(--muted-foreground)',
  },
});
