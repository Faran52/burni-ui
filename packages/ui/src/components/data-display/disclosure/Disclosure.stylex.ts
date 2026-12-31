import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
  trigger: {
    'display': 'flex',
    'gap': '9px',
    'alignItems': 'center',
    'width': '100%',
    'paddingBlock': '10px',
    'paddingInline': '4px',
    'font': 'inherit',
    'fontSize': 'var(--text-body)',
    'textAlign': 'start',
    'cursor': 'pointer',
    'borderRadius': 'var(--radius-sm)',
    'fontWeight': 500,
    'transition': {
      'default': 'color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    '--burni-disclosure-mark-color': {
      'default': 'initial',
      ':hover': 'var(--muted-foreground)',
    },
    'color': {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    'outlineOffset': '2px',
  },
  triggerSm: {
    gap: '8px',
    justifySelf: 'start',
    width: 'auto',
    maxWidth: '100%',
    paddingBlock: '4px',
    paddingInline: '8px',
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'color-mix(in srgb, var(--accent) 40%, transparent)',
    },
  },
  triggerSmFill: {
    justifySelf: 'stretch',
  },
  mark: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    order: 1,
    width: '16px',
    height: '16px',
    color: 'var(--burni-disclosure-mark-color, var(--faint))',
    rotate: '0deg',
    transitionProperty: 'rotate, color',
    transitionDuration: {
      'default': 'var(--motion-collapse), var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-collapse-ease), var(--motion-ease)',
  },
  markOpen: {
    color: 'var(--muted-foreground)',
    rotate: '180deg',
  },
  markPushed: {
    marginInlineStart: 'auto',
  },
  markStaticOverride: {
    rotate: '0deg',
  },
  meta: {
    marginInlineStart: 'auto',
    marginInlineEnd: '2px',
    fontWeight: 400,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
  },
  body: {
    paddingTop: '0',
    paddingRight: '4px',
    paddingBottom: '12px',
    paddingLeft: '4px',
    fontSize: 'var(--text-body)',
    lineHeight: 1.6,
    color: 'var(--muted-foreground)',
  },
  bodySm: {
    paddingTop: '4px',
    paddingRight: '8px',
    paddingBottom: '8px',
    paddingLeft: '8px',
  },
});
