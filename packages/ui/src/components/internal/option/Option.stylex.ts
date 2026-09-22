import * as stylex from '@stylexjs/stylex';

/**
 * The row Menu, Select and Autocomplete all draw. One highlight, whichever device moved last:
 * pointer and keyboard write the same `data-highlighted`, so there is never a row the keyboard
 * thinks is current and a different one under the mouse.
 */
const LIT = ':is(:hover, [data-highlighted])';

// On the row, so the detail and the state mark can see which row they are in.
export const rowMarker = stylex.defineMarker();

export const styles = stylex.create({
  row: {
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
    backgroundColor: {
      default: 'transparent',
      [LIT]: 'var(--accent)',
    },
    borderRadius: 'var(--radius-sm)',
  },
  rowDestructive: {
    color: {
      default: 'var(--destructive)',
      [LIT]: 'color-mix(in oklab, var(--destructive) 82%, #fff)',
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
  detail: {
    display: 'block',
    overflow: 'hidden',
    fontSize: 'var(--text-figure)',
    color: {
      default: 'var(--faint)',
      [stylex.when.ancestor('[data-highlighted]', rowMarker)]: 'var(--muted-foreground)',
    },
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  /*
   * Always present and always reserving its width, so choosing does not shift the label.
   *
   * Two attributes because two machines disagree: a listbox row reports `aria-selected` and a menu
   * row reports `aria-checked`, and this component draws the tick for both.
   */
  state: {
    display: 'flex',
    flex: 'none',
    color: 'var(--primary)',
    visibility: {
      default: 'hidden',
      [stylex.when.ancestor(':is([aria-selected="true"], [aria-checked="true"])', rowMarker)]: 'visible',
    },
  },
  hint: {
    flex: 'none',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    color: 'var(--dim)',
  },
  // The part of a label that matched what was typed. No fill: a highlight that paints a block
  // behind the text is a selection, and nothing here is selected.
  match: {
    fontWeight: 500,
    color: {
      default: 'var(--primary)',
      [stylex.when.ancestor('[data-highlighted]', rowMarker)]: 'color-mix(in oklab, var(--primary) 55%, #fff)',
    },
    backgroundColor: 'transparent',
  },
  groupLabel: {
    paddingTop: '7px',
    paddingRight: '9px',
    paddingBottom: '5px',
    paddingLeft: '9px',
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--faint)',
    textTransform: 'uppercase',
    letterSpacing: '.07em',
  },
  separator: {
    height: '1px',
    marginBlock: '5px',
    marginInline: '4px',
    backgroundColor: 'rgb(255 255 255 / .08)',
  },
  separatorFlat: {
    backgroundColor: 'var(--hair)',
  },
});
