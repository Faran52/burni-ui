import * as stylex from '@stylexjs/stylex';

// `:focus` rather than `:focus-visible`, because a link nobody can see is a link nobody can click.
export const styles = stylex.create({
  link: {
    position: 'fixed',
    insetInlineStart: '12px',
    top: '12px',
    zIndex: 100,
    boxSizing: 'border-box',
    maxWidth: 'calc(100vw - 24px)',
    paddingBlock: '8px',
    paddingInline: '14px',
    fontSize: 'var(--text-ui)',
    fontWeight: 500,
    color: 'var(--foreground)',
    textDecorationLine: 'none',
    borderRadius: 'var(--radius-md)',
    outlineOffset: '2px',
    // Whole while it moves: glass that fades has nothing behind it to blur.
    opacity: {
      'default': 0,
      ':focus': 1,
    },
    pointerEvents: {
      'default': 'none',
      ':focus': 'auto',
    },
    transitionDelay: {
      'default': '0s, var(--motion-toggle)',
      ':focus': '0s',
    },
    transitionDuration: 'var(--motion-toggle), 0s',
    transitionProperty: {
      'default': 'translate, opacity',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    // Its own height and the gap above it, so it comes from past the top of the window.
    translate: {
      'default': '0 calc(-100% - 16px)',
      ':focus': '0 0',
    },
  },
});
