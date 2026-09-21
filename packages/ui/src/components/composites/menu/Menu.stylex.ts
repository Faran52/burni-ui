import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Chrome, so it takes the material. The row comes from Option.
  panel: {
    minWidth: '190px',
    padding: '5px',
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
});
