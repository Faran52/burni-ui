import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
  },
  rootHorizontal: {
    gridAutoFlow: 'column',
  },
  // A set needs a rule between its members, which is why this is not Disclosure's stylesheet.
  item: {
    borderBottomWidth: {
      'default': '1px',
      ':last-child': 0,
    },
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--hair)',
  },
  itemHorizontal: {
    borderBottomWidth: 0,
    borderInlineEndWidth: {
      'default': '1px',
      ':last-child': 0,
    },
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: 'var(--hair)',
  },
  // The pattern puts the trigger in a heading, and a heading arrives with a UA font and margin.
  heading: {
    margin: 0,
    font: 'inherit',
  },
  trigger: {
    'display': 'flex',
    'gap': '9px',
    'alignItems': 'center',
    'width': '100%',
    'paddingBlock': '11px',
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
    '--burni-accordion-mark-color': {
      'default': 'initial',
      ':hover': 'var(--muted-foreground)',
    },
    'color': {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    'outlineOffset': '2px',
  },
  triggerDisabled: {
    'color': 'var(--dim)',
    'cursor': 'not-allowed',
    '--burni-accordion-mark-color': 'var(--dim)',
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
  mark: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    order: 1,
    width: '16px',
    height: '16px',
    color: 'var(--burni-accordion-mark-color, var(--faint))',
    rotate: '0deg',
    transitionProperty: 'rotate, color',
    transitionDuration: {
      'default': 'var(--motion-collapse), var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-collapse-ease), var(--motion-ease)',
  },
  markPushed: {
    marginInlineStart: 'auto',
  },
  markOpen: {
    color: 'var(--muted-foreground)',
    rotate: '180deg',
  },
  body: {
    paddingTop: 0,
    paddingRight: '4px',
    paddingBottom: '12px',
    paddingLeft: '4px',
    fontSize: 'var(--text-body)',
    lineHeight: 1.6,
    color: 'var(--muted-foreground)',
  },
});
