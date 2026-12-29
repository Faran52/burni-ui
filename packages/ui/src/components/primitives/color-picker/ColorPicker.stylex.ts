import * as stylex from '@stylexjs/stylex';

// What a see-through colour is drawn over. Fixed greys, so a colour reads the same in either theme.
const CHECKER = 'repeating-conic-gradient(rgb(204 204 204) 0 25%, rgb(255 255 255) 0 50%)';
const HAIRLINE = 'inset 0 0 0 1px rgb(127 127 127 / .35)';

export const styles = stylex.create({
  trigger: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    textAlign: 'start',
  },
  triggerOpen: {
    boxShadow: 'var(--ring-expanded)',
  },
  triggerReadOnly: {
    cursor: 'default',
  },
  // The colour is a layer over the checks, so one element shows both.
  paint: (color: string) => ({
    backgroundImage: `linear-gradient(${color}, ${color}), ${CHECKER}`,
  }),
  chip: {
    flex: 'none',
    width: '18px',
    height: '18px',
    backgroundSize: 'auto, 8px 8px',
    borderRadius: 'var(--radius-sm)',
    boxShadow: HAIRLINE,
    forcedColorAdjust: 'none',
  },
  text: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground)',
  },
  mark: {
    display: 'grid',
    placeItems: 'center',
    marginInlineStart: '2px',
    color: 'var(--faint)',
  },
  panel: {
    display: {
      'default': 'grid',
      ':is([hidden])': 'none',
    },
    gap: '12px',
    width: '256px',
    maxWidth: 'calc(100vw - 24px)',
    padding: '12px',
    borderRadius: 'var(--radius-lg)',
    outlineStyle: 'none',
  },
  area: {
    height: '148px',
    cursor: 'crosshair',
    borderRadius: 'var(--radius-md)',
    boxShadow: HAIRLINE,
  },
  shade: {
    width: '100%',
    height: '100%',
    borderRadius: 'inherit',
  },
  thumb: {
    width: '20px',
    height: '16px',
    borderRadius: '999px',
    outlineOffset: '2px',
  },
  // Solid in the colour it picks, and clear over the real one while it is held.
  knob: (color: string) => ({
    '--burni-lens-cover': color,
    '--burni-lens-ring': 'inset 0 0 0 3px rgb(255 255 255)',
  }),
  // Zag centres the thumb of the area, and leaves this one hanging from its corner.
  sliderThumb: {
    translate: '-50% -50%',
  },
  slider: {
    height: '12px',
    cursor: 'pointer',
    borderRadius: '999px',
  },
  sliderChecked: {
    backgroundImage: CHECKER,
    backgroundSize: '8px 8px',
  },
  sliderTrack: {
    height: '100%',
    borderRadius: 'inherit',
    boxShadow: HAIRLINE,
  },
  swatches: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  swatch: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: '22px',
    height: '22px',
    backgroundSize: 'auto, 8px 8px',
    borderRadius: '999px',
    boxShadow: HAIRLINE,
    forcedColorAdjust: 'none',
    outlineOffset: '2px',
  },
  // White inside a dark rim, since it has to show on any colour.
  swatchDot: {
    width: '8px',
    height: '8px',
    backgroundColor: 'rgb(255 255 255)',
    borderRadius: '999px',
    boxShadow: '0 0 0 1px rgb(0 0 0 / .45)',
  },
});
