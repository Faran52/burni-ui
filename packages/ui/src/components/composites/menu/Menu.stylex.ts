import * as stylex from '@stylexjs/stylex';

/**
 * The panel padding, and the distance a submenu has to clear to sit beside its parent rather than
 * on it: Zag anchors a submenu to the trigger row, and the row is inset by exactly this much.
 * One number, because two drift the moment either is retuned.
 */
export const panelPad = 5;

export const styles = stylex.create({
  // Chrome, so it takes the material. The row comes from Option.
  panel: {
    minWidth: '190px',
    padding: panelPad,
    borderRadius: 'var(--radius-xl)',
    listStyle: 'none',
    margin: 0,
    transformOrigin: {
      'default': 'top center',
      ':is([data-placement^="top"])': 'bottom center',
    },
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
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
  // A row that owns a submenu stays lit while its child is showing, so the trail back to the
  // trigger is visible rather than something the eye has to remember.
  open: {
    color: 'var(--foreground)',
    backgroundColor: 'var(--accent)',
  },
  // Points the way in. It is the same chevron the trigger uses, turned a quarter.
  into: {
    color: 'var(--faint)',
    rotate: '0deg',
  },
});
