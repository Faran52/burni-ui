import * as stylex from '@stylexjs/stylex';

// Carried by the root so a Disclosure can see the one stacked above it.
export const rootMarker = stylex.defineMarker();

export const styles = stylex.create({
  root: {
    display: 'grid',
    /**
     * The separator belongs to the lower of two stacked instances, and only that instance can see
     * the pair. `[class]` is there because the API wants a selector; the marker is what narrows it
     * to a Disclosure. Note this is the general sibling combinator, so an instance separated from
     * the one above it by other content still takes the rule.
     */
    boxShadow: {
      default: null,
      [stylex.when.siblingBefore('[class]', rootMarker)]: 'inset 0 1px 0 var(--hair)',
    },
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
    'background': 'none',
    'borderRadius': 'var(--radius-sm)',
    'transition': 'color var(--motion-fast)',
    '--lnt-disclosure-mark-color': {
      'default': 'initial',
      ':hover': 'var(--muted-foreground)',
    },
    'color': {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    'outlineOffset': '2px',
  },
  mark: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    order: 1,
    width: '16px',
    height: '16px',
    color: 'var(--lnt-disclosure-mark-color, var(--faint))',
    rotate: '0deg',
    transition: {
      'default': 'rotate var(--motion-fast) var(--motion-ease), color var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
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
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--faint)',
  },
  // `hidden` is toggled imperatively by the collapse effect, to skip the mount animation, so the
  // rule reads the attribute rather than a prop that would re-render to set it.
  panel: {
    overflow: 'hidden',
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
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
});
