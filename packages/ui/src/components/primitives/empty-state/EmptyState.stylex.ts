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
    marginBottom: '6px',
    color: 'var(--faint)',
    borderRadius: 'var(--radius-lg)',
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
    color: 'var(--muted-foreground)',
  },
});
