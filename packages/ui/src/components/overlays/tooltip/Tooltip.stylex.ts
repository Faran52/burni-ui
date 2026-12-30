import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  content: {
    maxWidth: 'min(16rem, calc(100vw - 16px))',
    paddingBlock: '4px',
    paddingInline: '8px',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground)',
    textAlign: 'start',
    overflowWrap: 'anywhere',
    textWrap: 'pretty',
    borderRadius: 'var(--radius-sm)',
  },
});
