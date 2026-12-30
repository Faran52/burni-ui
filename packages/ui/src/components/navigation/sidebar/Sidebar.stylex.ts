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
      default: 'opacity var(--motion-toggle) var(--motion-toggle-ease)',
      [REDUCED]: 'none',
    },
  },
  // Gone before the edge gets to it, and back at the pace of the edge.
  faded: {
    opacity: 0,
    transition: {
      default: 'opacity var(--motion-dismiss) linear',
      [REDUCED]: 'none',
    },
  },
  // At its full length while the edge closes in, rather than cut shorter at every step.
  labelFaded: {
    flexShrink: 0,
    flexBasis: 'auto',
  },
  rule: {
    '::before': {
      content: '""',
      position: 'absolute',
      insetInlineStart: '18px',
      width: '16px',
      top: '22px',
      height: '1px',
      backgroundColor: 'var(--border)',
      opacity: 0,
      transition: {
        default: 'opacity var(--motion-toggle) var(--motion-toggle-ease)',
        [REDUCED]: 'none',
      },
    },
  },
  ruleShown: {
    '::before': {
      opacity: 1,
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
    position: 'relative',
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
    transitionProperty: 'color, background-color',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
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
  // Stands in for an icon once the label has gone.
  initial: {
    fontWeight: 600,
    userSelect: 'none',
    transition: {
      default: 'opacity var(--motion-toggle) var(--motion-toggle-ease)',
      [REDUCED]: 'none',
    },
  },
  // Out of the row, so a sidebar with no icon at all has its labels at the edge.
  iconOver: {
    position: 'absolute',
    insetInlineStart: '12px',
  },
  label: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    transition: {
      default: 'opacity var(--motion-toggle) var(--motion-toggle-ease)',
      [REDUCED]: 'none',
    },
  },
});
