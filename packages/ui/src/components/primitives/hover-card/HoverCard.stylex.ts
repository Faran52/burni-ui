import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // A box, not `display: contents`: the popper measures this element, and a box-less one reports
  // nothing to measure.
  trigger: {
    display: 'inline-flex',
    borderRadius: 'var(--radius-sm)',
    outlineOffset: '2px',
  },
  card: {
    display: {
      'default': 'grid',
      ':is([hidden])': 'none',
    },
    gap: '8px',
    width: 'max-content',
    maxWidth: 'min(20rem, calc(100vw - 24px))',
    padding: '12px',
    fontSize: 'var(--text-body)',
    lineHeight: 1.6,
    color: 'var(--foreground-2)',
    textWrap: 'pretty',
    borderRadius: 'var(--radius-lg)',
  },
});
