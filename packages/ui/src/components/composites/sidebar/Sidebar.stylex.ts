import * as stylex from '@stylexjs/stylex';

const REDUCED = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
  // The icons stand at one distance from the edge in both widths, so nothing moves but the edge.
  root: {
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    width: '220px',
    maxWidth: '100%',
    height: '100%',
    overflow: 'hidden',
    color: 'var(--foreground-2)',
    borderInlineEndWidth: '1px',
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: 'var(--hair)',
    backgroundColor: 'var(--sidebar)',
    transitionTimingFunction: 'var(--motion-toggle-ease)',
    transitionDuration: 'var(--motion-toggle)',
    transitionProperty: {
      default: 'width',
      [REDUCED]: 'none',
    },
  },
  rootCollapsed: {
    width: '53px',
  },
  edge: {
    flex: 'none',
    paddingBlock: '12px',
    paddingInline: '16px',
  },
  body: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    minHeight: 0,
    paddingBlockEnd: '8px',
    overflowX: 'hidden',
    overflowY: 'auto',
    scrollbarWidth: 'none',
  },
  group: {
    position: 'relative',
    paddingBlockStart: '8px',
  },
  heading: {
    paddingInline: '6px',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    transition: {
      default: 'opacity var(--motion-state)',
      [REDUCED]: 'none',
    },
  },
  faded: {
    opacity: 0,
  },
  rule: {
    '::before': {
      content: '""',
      position: 'absolute',
      insetInline: '18px',
      top: '22px',
      height: '1px',
      backgroundColor: 'var(--border)',
    },
  },
  list: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '1px',
    paddingBlock: 0,
    paddingInline: '6px',
    margin: 0,
    listStyleType: 'none',
  },
  link: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    height: '28px',
    paddingInline: '12px',
    overflow: 'hidden',
    fontSize: 'var(--text-ui)',
    color: {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    textDecorationLine: 'none',
    whiteSpace: 'nowrap',
    borderRadius: 'var(--radius-md)',
    outlineOffset: '-2px',
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--muted)',
    },
    transition: {
      default: 'color var(--motion-state), background-color var(--motion-state)',
      [REDUCED]: 'none',
    },
  },
  linkCurrent: {
    fontWeight: 500,
    color: 'var(--foreground)',
    backgroundColor: 'var(--accent)',
  },
  icon: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: '16px',
    height: '16px',
  },
  label: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    transition: {
      default: 'opacity var(--motion-state)',
      [REDUCED]: 'none',
    },
  },
});
