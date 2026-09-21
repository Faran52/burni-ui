import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  field: {
    display: 'grid',
    gap: '5px',
  },
  label: {
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--faint)',
    textTransform: 'uppercase',
    letterSpacing: '.07em',
  },
  // The recess comes from the control, not from the surface behind it: a field that borrows its
  // depth from its container is a different depth on a card than on a dialog.
  root: {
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
      color: 'var(--dim)',
    },
  },
  // For a path, a model id, a session id: a literal is read character by character.
  literal: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
  },
  mark: {
    display: 'flex',
    flex: 'none',
    color: 'var(--faint)',
  },
  clear: {
    display: 'flex',
    flex: 'none',
    padding: '2px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': null,
      ':hover': 'var(--accent)',
    },
    borderRadius: 'var(--radius-xs)',
  },
  hint: {
    fontSize: 'var(--text-figure)',
    color: 'var(--faint)',
  },
  hintError: {
    color: 'var(--destructive)',
  },
});
