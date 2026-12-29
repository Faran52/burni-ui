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
    borderRadius: 'var(--radius-md)',
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px transparent, 0 0 0 6px transparent',
      ':hover': 'var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .09), 0 0 0 6px transparent',
      ':focus': 'var(--ring-expanded)',
    },
    transitionProperty: 'box-shadow, opacity',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      ':focus': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: {
      'default': 'var(--motion-ease)',
      ':focus': 'var(--motion-pop-ease)',
    },
    outlineWidth: 0,
    outlineStyle: 'none',
  },
  cellInvalid: {
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px var(--destructive), 0 0 0 6px transparent',
      ':focus': 'var(--ring-invalid)',
    },
  },
  cellDisabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
});
