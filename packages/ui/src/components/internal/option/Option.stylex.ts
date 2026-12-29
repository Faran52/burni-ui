import * as stylex from '@stylexjs/stylex';

// The row Menu, Select and Autocomplete all draw.
const LIT = ':is(:hover, [data-highlighted])';
const CHOSEN = ':is([aria-selected="true"], [aria-checked="true"])';
const LIT_ONLY = ':is(:hover, [data-highlighted]):not([aria-selected="true"], [aria-checked="true"])';

// On the row, so the detail and the state mark can see which row they are in.
export const rowMarker = stylex.defineMarker();

export const styles = stylex.create({
  row: {
    position: 'relative',
    display: 'flex',
    gap: '9px',
    alignItems: 'center',
    width: '100%',
    paddingBlock: '7px',
    paddingInline: '9px',
    fontSize: 'var(--text-body)',
    color: {
      default: 'var(--foreground-2)',
      [LIT]: 'var(--foreground)',
    },
    textAlign: 'start',
    cursor: 'default',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    backgroundColor: {
      default: 'transparent',
      [LIT]: 'var(--accent)',
    },
    borderRadius: 'var(--radius-sm)',
  },
  // The design language's "where you are" bar: primary on the chosen row, quieter on the lit one.
  bar: {
    '::before': {
      content: '""',
      position: 'absolute',
      insetBlock: '7px',
      insetInlineStart: 0,
      width: '3px',
      borderStartEndRadius: '999px',
      borderEndEndRadius: '999px',
      backgroundColor: {
        default: null,
        [LIT_ONLY]: 'var(--muted-foreground)',
        [CHOSEN]: 'var(--primary)',
      },
    },
  },
  rowDestructive: {
    color: {
      default: 'var(--destructive-text)',
      [LIT]: 'color-mix(in oklab, var(--destructive-text) 82%, var(--lift))',
    },
    backgroundColor: {
      default: 'transparent',
      [LIT]: 'color-mix(in oklab, var(--destructive) 18%, transparent)',
    },
  },
  rowDisabled: {
    pointerEvents: 'none',
    opacity: 0.45,
  },
  icon: {
    display: 'flex',
    flex: 'none',
    width: '14px',
  },
  text: {
    flexGrow: 1,
    minWidth: 0,
  },
  // Clamped, not nowrap: nowrap text cannot be narrower than itself, so it would hold the list open.
  label: {
    display: '-webkit-box',
    overflow: 'hidden',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 1,
  },
  detail: {
    display: 'block',
    overflow: 'hidden',
    fontSize: 'var(--text-figure)',
    color: {
      default: 'var(--muted-foreground)',
      [stylex.when.ancestor('[data-highlighted]', rowMarker)]: 'var(--muted-foreground)',
    },
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  // Always present and always reserving its width, so choosing does not shift the label.
  state: {
    display: 'flex',
    flex: 'none',
    color: 'var(--primary)',
    visibility: {
      default: 'hidden',
      [stylex.when.ancestor(CHOSEN, rowMarker)]: 'visible',
    },
    opacity: {
      default: 0,
      [stylex.when.ancestor(CHOSEN, rowMarker)]: 1,
    },
    scale: {
      default: '.7',
      [stylex.when.ancestor(CHOSEN, rowMarker)]: '1',
    },
    transition: {
      'default': 'visibility var(--motion-fast), opacity var(--motion-state), scale var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  hint: {
    flex: 'none',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
  },
  // The part of a label that matched what was typed. No fill: a highlight that paints a block
  // behind the text is a selection, and nothing here is selected.
  match: {
    fontWeight: 500,
    color: {
      default: 'var(--primary-text)',
      [stylex.when.ancestor('[data-highlighted]', rowMarker)]: 'color-mix(in oklab, var(--primary) 55%, var(--lift))',
    },
    backgroundColor: 'transparent',
  },
  groupLabel: {
    paddingTop: '7px',
    paddingRight: '9px',
    paddingBottom: '5px',
    paddingLeft: '9px',
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--muted-foreground)',
    textTransform: 'uppercase',
    letterSpacing: '.07em',
  },
  separator: {
    height: '1px',
    marginBlock: '5px',
    marginInline: '4px',
    backgroundColor: 'rgb(var(--veil) / .08)',
  },
  separatorFlat: {
    backgroundColor: 'var(--hair)',
  },
});
