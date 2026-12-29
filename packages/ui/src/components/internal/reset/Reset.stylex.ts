import * as stylex from '@stylexjs/stylex';

// A component resets its own element.
// A machine that hides its input marks the part drawn for it, which never has focus itself.
const FOCUSED = ':is(:focus-visible, [data-focus-visible])';

// Closes in on what took the focus, as the ring of a Mac does. A panel with a motion of its own takes that
// after this one, or it never leaves.
const ringIn = stylex.keyframes({
  from: {
    outlineColor: 'transparent',
    outlineOffset: '6px',
  },
});

export const reset = stylex.create({
  bareButton: {
    padding: 0,
    margin: 0,
    font: 'inherit',
    color: 'inherit',
    cursor: 'pointer',
    // Chrome paints rgba(51,181,229,.4) over a whole control on tap, which on these surfaces reads
    // as a white flash, and a label a finger lands on is not text anybody meant to select.
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    // `transparent`, not nothing: a UA still paints ButtonFace on a <button> even with
    // `appearance: none`, and a variant that nulls this property would let it back through.
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    borderStyle: 'none',
    appearance: 'none',
  },
  bareInput: {
    padding: 0,
    margin: 0,
    font: 'inherit',
    color: 'inherit',
    // No userSelect here: the text inside a field is the one thing a reader does select.
    WebkitTapHighlightColor: 'transparent',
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
      default: 0,
      [FOCUSED]: '2px',
    },
    outlineStyle: {
      default: 'none',
      [FOCUSED]: 'solid',
    },
    outlineColor: {
      default: null,
      [FOCUSED]: 'color-mix(in oklab, var(--ring) 75%, transparent)',
    },
    animationName: {
      default: null,
      [FOCUSED]: ringIn,
    },
    animationDuration: {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    animationTimingFunction: 'var(--motion-pop-ease)',
  },
});
