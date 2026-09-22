import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBlock: '56px',
    paddingInline: '24px',
    textAlign: 'center',
  },
  mark: {
    'display': 'grid',
    'flex': 'none',
    'placeItems': 'center',
    'width': '72px',
    'height': '72px',
    'marginBottom': '6px',
    'color': 'var(--lnt-empty-ink)',
    'backgroundColor': 'color-mix(in oklab, var(--lnt-empty-ink) 15%, transparent)',
    'borderRadius': 'var(--radius-xl)',
    '--lnt-empty-ink': 'var(--primary)',
  },
  markSuccess: {
    '--lnt-empty-ink': 'var(--ok)',
  },
  markWarn: {
    '--lnt-empty-ink': 'var(--warn)',
  },
  markError: {
    '--lnt-empty-ink': 'var(--destructive)',
  },
  markNeutral: {
    '--lnt-empty-ink': 'var(--muted-foreground)',
  },
  title: {
    margin: 0,
    fontSize: 'var(--text-ui)',
    fontWeight: 500,
    color: 'var(--muted-foreground)',
  },
  hint: {
    maxWidth: '24rem',
    margin: 0,
    fontSize: 'var(--text-body)',
    lineHeight: 1.55,
    color: 'var(--faint)',
  },
});
