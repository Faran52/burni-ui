import * as stylex from '@stylexjs/stylex';

// `:focus` rather than `:focus-visible`, because a link nobody can see is a link nobody can click.
export const styles = stylex.create({
  link: {
    position: {
      'default': 'absolute',
      ':focus': 'fixed',
    },
    insetInlineStart: {
      'default': null,
      ':focus': '12px',
    },
    top: {
      'default': null,
      ':focus': '12px',
    },
    zIndex: 100,
    boxSizing: 'border-box',
    width: {
      'default': '1px',
      ':focus': 'auto',
    },
    maxWidth: 'calc(100vw - 24px)',
    height: {
      'default': '1px',
      ':focus': 'auto',
    },
    paddingBlock: {
      'default': 0,
      ':focus': '8px',
    },
    paddingInline: {
      'default': 0,
      ':focus': '12px',
    },
    margin: {
      'default': '-1px',
      ':focus': 0,
    },
    overflow: {
      'default': 'hidden',
      ':focus': 'visible',
    },
    fontSize: 'var(--text-ui)',
    color: 'var(--foreground)',
    textDecorationLine: 'none',
    whiteSpace: {
      'default': 'nowrap',
      ':focus': 'normal',
    },
    backgroundColor: {
      'default': 'transparent',
      ':focus': 'var(--popover)',
    },
    borderRadius: 'var(--radius-md)',
    boxShadow: {
      'default': null,
      ':focus': 'var(--shadow-panel)',
    },
    outlineOffset: '2px',
    clipPath: {
      'default': 'inset(50%)',
      ':focus': 'none',
    },
  },
});
