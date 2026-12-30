import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBlock: '56px',
    paddingInline: '24px',
    overflowWrap: 'anywhere',
    textAlign: 'center',
  },
  // The tile is the content surface, glass or flat by tier, so it is never a tinted sticker.
  mark: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: '72px',
    height: '72px',
    marginBottom: '12px',
    color: 'var(--faint)',
    borderRadius: 'var(--radius-lg)',
  },
  title: {
    margin: 0,
    fontSize: 'var(--text-ui)',
    fontWeight: 600,
    color: 'var(--foreground)',
  },
  hint: {
    maxWidth: '24rem',
    margin: 0,
    fontSize: 'var(--text-body)',
    lineHeight: 1.5,
    textWrap: 'balance',
    color: 'var(--muted-foreground)',
  },
});
