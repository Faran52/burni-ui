export type ScaleToken = keyof typeof scale;

/* Type, radius, and the two font families. */

export const text = {
  /* Six steps. Pointer-first density: the body step is 11.5px, not 14. */
  'text-eyebrow': '.594rem',
  'text-figure': '.688rem',
  'text-body': '.719rem',
  'text-value': '.813rem',
  'text-title': '1rem',
  'text-display': '1.375rem',
} as const;

export const fonts = {
  'font-sans': '"Geist Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  'font-mono': '"Geist Mono Variable", ui-monospace, "SF Mono", menlo, consolas, monospace',
} as const;

/*
 * Radius, read against a CIRCULAR corner, which is what the kit draws.
 *
 * These were briefly multiplied by 1.3 to compensate for a `corner-shape: superellipse(2.6)`
 * that was too square. Both are gone together. A compensating multiplier is a smell: it means the
 * thing being compensated for is wrong, and it makes the small end of the scale wrong everywhere
 * it is used honestly.
 *
 * Named for what a thing is rather than for a size, and nested corners are concentric:
 * inner = outer - padding.
 */
export const radius = {
  'radius-xs': '4px', /* small marks: checkboxes, tags */
  'radius-sm': '5px', /* a control inside another control: a menu row in its panel */
  'radius-md': '7px', /* controls: buttons, inputs, table row hover */
  'radius-lg': '9px', /* surfaces: cards, panes, dialogs */
  'radius-xl': '11px', /* the window frame, and a panel holding rows at radius-sm */
} as const;

/*
 * The material. Frost scales with the thickness of the glass, so a component overrides these
 * locally rather than sharing one value: a dialog is a slab at 40, a card is a sheet at 22, a
 * slider thumb is a lens at 1.
 */
export const material = {
  'glass-blur': '40px',
  'glass-sat': '200%',
  'glass-opacity': '54%',
} as const;

export const scale = {
  ...text,
  ...fonts,
  ...radius,
  ...material,
} as const;
