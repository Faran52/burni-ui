import * as stylex from '@stylexjs/stylex';

// The recessed field shell, shared by Input and Autocomplete, which draw the same control and
// differ only in what sits inside it.
export const field = stylex.create({
  root: {
    display: 'grid',
    // An input asks for some 150px, and would hold the field open past its container.
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '5px',
  },
  label: {
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--muted-foreground)',
    textTransform: 'uppercase',
    letterSpacing: '.07em',
  },
  required: {
    marginInlineStart: '3px',
    color: 'var(--destructive-text)',
  },
  shell: {
    display: 'flex',
    gap: '7px',
    alignItems: 'center',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-md)',
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':focus-within': 'var(--ring-expanded)',
    },
    transition: {
      'default': 'box-shadow var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  invalid: {
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
      ':focus-within': 'var(--ring-invalid)',
    },
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  sm: {
    height: '28px',
    paddingInline: '9px',
  },
  md: {
    height: '36px',
    paddingInline: '11px',
  },
  control: {
    'flexGrow': 1,
    'minWidth': 0,
    'fontSize': 'var(--text-body)',
    'color': 'var(--foreground)',
    'outlineWidth': 0,
    'outlineStyle': 'none',
    '::placeholder': {
      color: 'var(--muted-foreground)',
    },
  },
  hint: {
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
  },
  hintError: {
    color: 'var(--destructive-text)',
  },
});
