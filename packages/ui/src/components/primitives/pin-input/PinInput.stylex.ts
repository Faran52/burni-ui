import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  cells: {
    display: 'flex',
    gap: '6px',
  },
  cell: {
    width: '34px',
    height: '40px',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground)',
    textAlign: 'center',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-sm)',
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':focus': 'var(--ring-expanded)',
    },
    transition: {
      'default': 'box-shadow var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineWidth: 0,
    outlineStyle: 'none',
  },
  cellInvalid: {
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
      ':focus': 'var(--ring-invalid)',
    },
  },
  cellDisabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
});
