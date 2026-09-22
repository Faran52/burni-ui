export type ScaleToken = keyof typeof scale;

/* Type, radius, and the two font families. */

export const text = {
  /* Six steps. Pointer-first density: the body step is 11.5px, not 14. */
  'text-eyebrow': '.594rem', /* an uppercase label above a group */
  'text-figure': '.688rem', /* a number, in mono */
  'text-body': '.719rem', /* prose, and the small control */
  'text-ui': '.781rem', /* the standard control */
  'text-value': '.875rem', /* a title, and a figure worth reading first */
  'text-metric': '1.063rem', /* the one number on a card */
} as const;

export const fonts = {
  'font-sans': '"Geist Variable", ui-sans-serif, system-ui, -apple-system, sans-serif',
  'font-mono': '"Geist Mono Variable", ui-monospace, "SF Mono", menlo, consolas, monospace',
} as const;

// Radius, read against a CIRCULAR corner, which is what the kit draws.
export const radius = {
  'radius-xs': '4px', /* small marks: checkboxes, tags */
  'radius-sm': '5px', /* a control inside another control: a menu row in its panel */
  'radius-md': '7px', /* controls: buttons, inputs, table row hover */
  'radius-lg': '9px', /* surfaces: cards, panes, dialogs */
  'radius-xl': '11px', /* the window frame, and a panel holding rows at radius-sm */
} as const;

// The material.
export const material = {
  'glass-blur': '40px',
  'glass-sat': '200%',
  'glass-opacity': '54%',
  /* A card is a sheet, so it takes a third of the blur and lets more of the wash through. */
  'card-blur': '22px',
  'card-frost': '52%',
  // The scrim behind a dialog, and the number that decides whether the dialog reads as glass.
  'scrim': 'rgb(0 0 0 / .24)',
  // A button is the thickest small thing in the kit and the one you look straight at, so its glass
  // is denser and darker than a sheet: more tint, less blur, less saturation.
  'button-blur': '10px',
  'button-frost': '78%',
} as const;

// A lit top edge and a shaded bottom are the two ends of one bevel, not a ring.
export const elevation = {
  'shadow-raised':
    'inset 0 1px 0 rgb(255 255 255 / .13), inset 0 -1px 0 rgb(0 0 0 / .24), '
    + 'inset 0 0 0 1px rgb(255 255 255 / .07), 0 1px 1px rgb(0 0 0 / .4), 0 2px 6px rgb(0 0 0 / .22)',
  'shadow-pressed':
    'inset 0 1px 3px rgb(0 0 0 / .38), inset 0 0 0 1px rgb(255 255 255 / .05), '
    + '0 1px 1px rgb(0 0 0 / .25)',
  'shadow-panel': 'inset 0 -1px 0 rgb(0 0 0 / .16), 0 12px 40px rgb(0 0 0 / .34)',
  'shadow-sheet':
    'inset 0 1px 0 rgb(255 255 255 / .1), inset 0 0 0 1px rgb(255 255 255 / .045), '
    + '0 10px 30px rgb(0 0 0 / .34)',
  /* The raised treatment on a mark small enough that the outer drop would be most of it. */
  'shadow-mark':
    'inset 0 1px 0 rgb(255 255 255 / .13), inset 0 -1px 0 rgb(0 0 0 / .24), '
    + 'inset 0 0 0 1px rgb(255 255 255 / .07), 0 1px 1px rgb(0 0 0 / .4)',
  'ring-expanded':
    'var(--sink-edge), inset 0 0 0 1px var(--ring), '
    + '0 0 0 2px color-mix(in oklab, var(--ring) 40%, transparent)',
  'ring-invalid':
    'var(--sink-edge), inset 0 0 0 1px var(--destructive), '
    + '0 0 0 2px color-mix(in oklab, var(--destructive) 40%, transparent)',
  /* The content sheet, and the two states an interactive one takes. */
  'shadow-card':
    'inset 0 1px 0 rgb(255 255 255 / .1), inset 0 0 0 1px rgb(255 255 255 / .045), '
    + '0 1px 2px rgb(0 0 0 / .3), 0 6px 20px rgb(0 0 0 / .2)',
  'shadow-card-lift':
    'inset 0 1px 0 rgb(255 255 255 / .15), inset 0 0 0 1px rgb(255 255 255 / .07), '
    + '0 1px 2px rgb(0 0 0 / .34), 0 8px 26px rgb(0 0 0 / .26)',
  'shadow-card-press':
    'inset 0 1px 3px rgb(0 0 0 / .3), inset 0 0 0 1px rgb(255 255 255 / .04)',
  /* A control the hand holds: lit along the top, and lifted off the track it rides. */
  'shadow-thumb':
    'inset 0 1px 0 rgb(255 255 255 / .4), inset 0 -1px 0 rgb(0 0 0 / .08), '
    + '0 1px 1px rgb(0 0 0 / .28), 0 2px 5px rgb(0 0 0 / .3)',
  'shadow-lens':
    'inset 0 1px 0 rgb(255 255 255 / .5), inset 0 -1px 0 rgb(0 0 0 / .05), '
    + 'inset 0 0 0 1px rgb(255 255 255 / .1), 0 2px 5px rgb(0 0 0 / .34), 0 7px 18px rgb(0 0 0 / .22)',
  'hairline': 'inset 0 0 0 1px var(--border)',
  'rim':
    'linear-gradient(180deg, rgb(255 255 255 / .24) 0, rgb(255 255 255 / .12) 2px, '
    + 'rgb(255 255 255 / .05) 38%, rgb(255 255 255 / .03) 72%, rgb(255 255 255 / .13) 100%)',
} as const;

export const scale = {
  ...text,
  ...fonts,
  ...radius,
  ...material,
  ...elevation,
} as const;
