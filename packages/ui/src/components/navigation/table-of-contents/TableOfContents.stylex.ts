import * as stylex from '@stylexjs/stylex';

const INDENT = 12;

export const styles = stylex.create({
  root: {
    minWidth: 0,
  },
  title: {
    marginBlockStart: '0',
    marginBlockEnd: '8px',
    fontSize: 'var(--text-body)',
    fontWeight: 600,
    color: 'var(--foreground)',
  },
  // Holds the rail rather than the list, since a list may hold nothing but its items.
  rail: {
    position: 'relative',
    borderInlineStartWidth: '1px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: 'var(--border)',
  },
  list: {
    padding: 0,
    margin: 0,
    listStyleType: 'none',
  },
  link: {
    display: 'block',
    paddingBlock: '4px',
    paddingInlineEnd: '8px',
    fontSize: 'var(--text-body)',
    lineHeight: 1.45,
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
    },
    textDecorationLine: 'none',
    overflowWrap: 'anywhere',
    borderRadius: 'var(--radius-sm)',
    outlineOffset: '-2px',
    transition: {
      'default': 'color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  linkCurrent: {
    color: 'var(--foreground)',
  },
  level: (level: number) => ({
    paddingInlineStart: `${String(INDENT + level * INDENT)}px`,
  }),
  mark: {
    // As tall as the text, not as the room around it.
    top: '4px',
    insetInlineStart: '-1px',
    width: '2px',
    height: 'calc(var(--height) - 8px)',
    pointerEvents: 'none',
    borderRadius: '999px',
    backgroundColor: 'var(--primary)',
    translate: '0 var(--top)',
    transitionTimingFunction: 'var(--motion-pop-ease)',
    transitionDuration: 'var(--motion-toggle)',
    transitionProperty: {
      'default': 'translate, height',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
});
