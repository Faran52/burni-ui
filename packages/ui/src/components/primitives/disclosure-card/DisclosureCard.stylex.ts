import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Tone rides two custom properties, so one value composites over the glass and over the flat fill.
  card: {
    display: 'grid',
    overflow: 'hidden',
    borderRadius: 'var(--radius-md)',
    backgroundColor: {
      'default': 'color-mix(in oklab, var(--lnt-dcard-tint, var(--card)) var(--card-frost, 62%), transparent)',
      '@media (prefers-reduced-transparency: reduce)': 'var(--lnt-dcard-tint, var(--card))',
    },
    boxShadow: 'var(--shadow-card), inset 0 0 0 1px var(--lnt-dcard-ring, transparent)',
    backdropFilter: {
      'default': 'blur(var(--card-blur, 22px)) saturate(190%)',
      '@media (prefers-reduced-transparency: reduce)': 'none',
    },
  },
  cardFlat: {
    backgroundColor: 'var(--lnt-dcard-tint, var(--muted))',
    boxShadow: 'inset 0 0 0 1px var(--lnt-dcard-ring, var(--border))',
    backdropFilter: 'none',
  },
  cardWarn: {
    '--lnt-dcard-tint': 'color-mix(in oklab, var(--warn) 7%, var(--muted))',
    '--lnt-dcard-ring': 'color-mix(in oklab, var(--warn) 40%, transparent)',
  },
  cardError: {
    '--lnt-dcard-tint': 'color-mix(in oklab, var(--destructive) 7%, var(--muted))',
    '--lnt-dcard-ring': 'color-mix(in oklab, var(--destructive) 40%, transparent)',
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
    textAlign: 'start',
    appearance: 'none',
    cursor: 'pointer',
    color: {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'rgb(255 255 255 / .03)',
    },
    outlineOffset: '-2px',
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
      'default': 'rotate var(--motion-fast) var(--motion-ease)',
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
  iconWarn: {
    color: 'var(--warn)',
  },
  iconError: {
    color: 'var(--destructive)',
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
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--faint)',
  },
  metaHorizontal: {
    writingMode: 'vertical-rl',
  },
  panel: {
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
    overflow: 'hidden',
  },
  body: {
    paddingTop: '10px',
    paddingRight: '12px',
    paddingBottom: '12px',
    paddingLeft: '12px',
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
