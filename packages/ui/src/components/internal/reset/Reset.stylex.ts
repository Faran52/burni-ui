import * as stylex from '@stylexjs/stylex';

/**
 * A component resets its own element. Relying on a page-level reset is how a component ends up
 * correct only where it was first drawn, which was the most repeated failure while the mocks were
 * being built. The focus ring is here for the same reason: a role is a promise, and every control
 * in the kit owes the keyboard the same one.
 */
export const reset = stylex.create({
  bareButton: {
    padding: 0,
    margin: 0,
    font: 'inherit',
    color: 'inherit',
    cursor: 'pointer',
    // `transparent`, not nothing: a UA still paints ButtonFace on a <button> even with
    // `appearance: none`, and a variant that nulls this property would let it back through.
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    borderStyle: 'none',
    appearance: 'none',
  },
  // Present to a screen reader, absent to everything else. A label that has to exist but must not
  // be seen is a reset, not a component style.
  srOnly: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    borderWidth: 0,
    borderStyle: 'none',
    clipPath: 'inset(50%)',
  },
  focusRing: {
    outlineWidth: {
      'default': 0,
      ':focus-visible': '2px',
    },
    outlineStyle: {
      'default': 'none',
      ':focus-visible': 'solid',
    },
    outlineColor: {
      'default': null,
      ':focus-visible': 'var(--ring)',
    },
  },
});
