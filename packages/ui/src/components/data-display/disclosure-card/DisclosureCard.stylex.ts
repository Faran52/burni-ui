import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  card: {
    display: 'grid',
    overflow: 'hidden',
    borderRadius: 'var(--radius-md)',
  },
  cardHorizontal: {
    gridAutoFlow: 'column',
    justifyContent: 'start',
    width: 'max-content',
    maxWidth: '100%',
  },
  trigger: {
    display: 'flex',
    gap: '9px',
    alignItems: 'center',
    width: '100%',
    paddingBlock: '8px',
    paddingInline: '10px',
    margin: '0',
    font: 'inherit',
    fontSize: 'var(--text-body)',
    fontWeight: 500,
    textAlign: 'start',
    appearance: 'none',
    cursor: 'pointer',
    color: {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'rgb(var(--veil) / .03)',
    },
    outlineOffset: '-2px',
    transitionProperty: 'color, background-color',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  triggerHorizontal: {
    flexDirection: 'column',
    gap: '10px',
    width: 'auto',
    height: '100%',
    paddingBlock: '10px',
    paddingInline: '8px',
  },
  mark: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: '14px',
    height: '14px',
    color: 'var(--faint)',
    rotate: '0deg',
    transition: {
      'default': 'rotate var(--motion-collapse) var(--motion-collapse-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  markOpen: {
    rotate: '180deg',
  },
  markHorizontal: {
    rotate: '-90deg',
  },
  markOpenHorizontal: {
    rotate: '90deg',
  },
  icon: {
    display: 'flex',
    flex: 'none',
    color: 'var(--faint)',
  },
  summary: {
    flex: '1',
    minWidth: '0',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  summaryHorizontal: {
    flex: 'none',
    maxHeight: '11rem',
    writingMode: 'vertical-rl',
    textOrientation: 'mixed',
  },
  meta: {
    flex: 'none',
    fontWeight: 400,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
  },
  metaToned: {
    color: 'var(--foreground-2)',
  },
  metaHorizontal: {
    writingMode: 'vertical-rl',
  },
  body: {
    paddingTop: '10px',
    paddingRight: '10px',
    paddingBottom: '11px',
    paddingLeft: '10px',
    fontSize: 'var(--text-body)',
    lineHeight: 1.55,
    color: 'var(--muted-foreground)',
    boxShadow: 'inset 0 1px 0 var(--hair)',
  },
  bodyHorizontal: {
    width: 'max-content',
    maxWidth: '26rem',
    height: '100%',
    boxShadow: 'inset 1px 0 0 var(--hair)',
  },
});
