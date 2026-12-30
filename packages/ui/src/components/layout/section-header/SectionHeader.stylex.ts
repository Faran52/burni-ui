import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flex: 'none',
    gap: '6px',
    alignItems: 'center',
    paddingTop: '12px',
    paddingRight: '12px',
    paddingBottom: '4px',
    paddingLeft: '12px',
    fontWeight: 600,
  },
  eyebrow: {
    fontSize: 'var(--text-body)',
    letterSpacing: '.07em',
    textTransform: 'uppercase',
    color: 'var(--muted-foreground)',
  },
  plain: {
    fontSize: 'var(--text-ui)',
    color: 'var(--foreground-2)',
  },
  // The words stand on one line whatever their letters, and the mark and the action centre on it.
  title: {
    display: 'flex',
    gap: '6px',
    alignItems: 'baseline',
    minWidth: 0,
    overflowWrap: 'anywhere',
  },
  mark: {
    display: 'flex',
    flex: 'none',
    color: 'var(--faint)',
  },
  count: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontWeight: 400,
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: 'normal',
    color: 'var(--muted-foreground)',
  },
  action: {
    marginInlineStart: 'auto',
    fontWeight: 400,
    // The header's tracking and casing are for the label, not for a button sitting in the same row.
    letterSpacing: 'normal',
    textTransform: 'none',
  },
});
