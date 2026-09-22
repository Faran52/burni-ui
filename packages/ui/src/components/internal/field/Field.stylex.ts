import * as stylex from '@stylexjs/stylex';

/**
 * The recessed field shell, shared by Input and Autocomplete, which draw the same control and
 * differ only in what sits inside it.
 *
 * The recess comes from the control, not from the surface behind it: a field that borrows its
 * depth from its container is a different depth on a card than it is in a dialog.
 */
export const field = stylex.create({
  root: {
    display: 'grid',
    gap: '5px',
  },
  label: {
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--faint)',
    textTransform: 'uppercase',
    letterSpacing: '.07em',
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
    /*
     * Stated, because the reset this is composed over is a button reset and a button's cursor is
     * a pointer. Everything else it brings is right for an input; that one line is not, and it
     * was landing a hand cursor on every text field.
     */
    'cursor': 'text',
    'fontSize': 'var(--text-body)',
    'color': 'var(--foreground)',
    'outlineWidth': 0,
    'outlineStyle': 'none',
    '::placeholder': {
      color: 'var(--dim)',
    },
  },
  hint: {
    fontSize: 'var(--text-figure)',
    color: 'var(--faint)',
  },
  hintError: {
    color: 'var(--destructive)',
  },
});
