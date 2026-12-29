import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  cells: {
    display: 'flex',
    gap: '6px',
  },
  cell: {
    // The character alone has this clock: it comes in over it, and is gone at once.
    '--settle': {
      'default': '0s',
      ':is([data-filled])': 'var(--motion-toggle)',
    },
    'width': '34px',
    'height': '40px',
    'fontFamily': 'var(--font-mono)',
    'fontSize': {
      'default': 'calc(var(--text-body) * .9)',
      ':is([data-filled])': 'var(--text-body)',
    },
    'color': {
      'default': 'transparent',
      ':is([data-filled])': 'var(--foreground)',
    },
    'caretColor': 'var(--foreground)',
    'textAlign': 'center',
    'backgroundColor': 'var(--sink)',
    'borderRadius': 'var(--radius-md)',
    'boxShadow': {
      'default': 'var(--sink-edge), inset 0 0 0 1px transparent, 0 0 0 6px transparent',
      ':hover': 'var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .09), 0 0 0 6px transparent',
      ':focus': 'var(--ring-expanded)',
    },
    'transitionProperty': 'box-shadow, opacity, color, font-size',
    'transitionDuration': {
      'default': 'var(--motion-fast), var(--motion-fast), var(--settle), var(--settle)',
      ':focus': 'var(--motion-toggle), var(--motion-toggle), var(--settle), var(--settle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    'transitionTimingFunction': {
      'default': 'var(--motion-ease), var(--motion-ease), var(--motion-pop-ease), var(--motion-pop-ease)',
      ':focus': 'var(--motion-pop-ease)',
    },
    'outlineWidth': 0,
    'outlineStyle': 'none',
    '::placeholder': {
      fontSize: 'var(--text-body)',
      color: 'var(--faint)',
    },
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
