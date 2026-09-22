import * as stylex from '@stylexjs/stylex';

// On the root, so the thumb can see that the hand is holding it.
export const draggingMarker = stylex.defineMarker();

/**
 * Registered, not merely declared. An unregistered custom property is an untyped token with
 * nothing to interpolate between, so the fill jumped straight back to opaque and the glass in
 * the thumb never appeared at all: the filter was mounted the whole time with nothing to show
 * through it.
 */
export const vars = stylex.defineVars({
  '--lnt-thumb-alpha': stylex.types.number(1),
});

export const styles = stylex.create({
  row: {
    display: 'flex',
    alignItems: 'center',
  },
  root: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: '30px',
    touchAction: 'none',
    cursor: {
      default: 'grab',
      [stylex.when.ancestor('[data-dragging]', draggingMarker)]: 'grabbing',
    },
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  // The track thickens under the hand, 6px to 7px. The rail and the fill move together because
  // they are two halves of one bar, not a bar and a marker.
  rail: {
    position: 'absolute',
    insetInline: 0,
    height: '6px',
    backgroundColor: 'var(--sink-deep)',
    borderRadius: '999px',
    boxShadow: 'var(--sink-edge)',
  },
  // The fill spans the whole track rather than stopping at the centre of the thumb. Tracking the
  // centre leaves half a thumb of empty track at 0 and half unfilled at 100.
  fill: {
    position: 'absolute',
    insetInlineStart: 0,
    height: '6px',
    backgroundColor: 'var(--primary)',
    borderRadius: '999px',
  },
  /**
   * A lens at 1px: 7px of frost erased a 6px track completely. The alpha rides a custom property
   * rather than the colour, because an inline colour beats every rule and the flat tier has to be
   * able to say the thumb is opaque.
   */
  thumb: {
    position: 'absolute',
    width: '28px',
    height: '18px',
    overflow: 'hidden',
    /*
     * The alpha is the whole effect, and CSS owns it: the filter stays mounted for the entire
     * gesture and only the fill thins, because `backdrop-filter` forces a full re-composite per
     * frame and a drag needs those frames for the pointer.
     */
    [vars['--lnt-thumb-alpha']]: {
      default: 1,
      [stylex.when.ancestor('[data-dragging]', draggingMarker)]: 0.34,
    },
    backgroundColor: `rgb(255 255 255 / ${vars['--lnt-thumb-alpha']})`,
    transitionProperty: '--lnt-thumb-alpha',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    borderRadius: '9px',
    boxShadow: 'var(--shadow-lens)',
    isolation: 'isolate',
    backdropFilter: 'blur(1px) saturate(150%) brightness(1.18)',
    outlineOffset: '2px',
  },
  // No glass to see through, so the thumb stays ink for the whole gesture. It still morphs:
  // the morph is the control answering the hand and has nothing to do with the material.
  thumbFlat: {
    backgroundColor: 'var(--foreground)',
    backdropFilter: 'none',
  },
  value: {
    minWidth: '3ch',
    marginInlineStart: '12px',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
    textAlign: 'end',
  },
});
