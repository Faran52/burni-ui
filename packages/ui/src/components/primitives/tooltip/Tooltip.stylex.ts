import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  content: {
    maxWidth: '16rem',
    paddingBlock: '4px',
    paddingInline: '8px',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground)',
    textAlign: 'start',
    textWrap: 'pretty',
    borderRadius: 'var(--radius-sm)',
  },
});
