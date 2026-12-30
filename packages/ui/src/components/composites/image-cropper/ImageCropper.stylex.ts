import * as stylex from '@stylexjs/stylex';

// White on every theme: it is read against the picture, not against the page.
const LINE = 'rgb(255 255 255 / .5)';
const SHADE = '0 0 0 9999px rgb(0 0 0 / .55)';
const THIN_SHADE = '0 0 0 9999px rgb(0 0 0 / .35)';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '12px',
    justifyItems: 'center',
    width: 'fit-content',
    minWidth: 'min(200px, 100%)',
    maxWidth: '100%',
  },
  // Hugs the picture: the machine takes the two for the same box.
  viewport: {
    width: 'fit-content',
    maxWidth: '100%',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-md)',
  },
  pannable: {
    cursor: 'grab',
  },
  panning: {
    cursor: 'grabbing',
  },
  image: {
    display: 'block',
    width: 'auto',
    maxWidth: '100%',
    height: 'auto',
    maxHeight: 'min(60vh, 480px)',
  },
  // The ring is inside the frame, since the viewport would cut it at the edge of the picture.
  selection: {
    cursor: 'move',
    boxShadow: {
      'default': `inset 0 0 0 1px white, ${SHADE}`,
      ':focus-visible': `inset 0 0 0 3px white, ${SHADE}`,
    },
    outlineOffset: '-2px',
    transitionProperty: 'box-shadow',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  // In the hand the shade thins, to show what the crop could still take in.
  held: {
    boxShadow: {
      'default': `inset 0 0 0 1px white, ${THIN_SHADE}`,
      ':focus-visible': `inset 0 0 0 3px white, ${THIN_SHADE}`,
    },
  },
  circle: {
    borderRadius: '50%',
  },
  grid: {
    borderWidth: 0,
    borderStyle: 'solid',
    borderColor: LINE,
    opacity: 0,
    transitionProperty: 'opacity',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  gridShown: {
    opacity: 1,
  },
  horizontal: {
    borderTopWidth: '1px',
    borderBottomWidth: '1px',
  },
  vertical: {
    borderLeftWidth: '1px',
    borderRightWidth: '1px',
  },
  edge: {
    minWidth: '12px',
    minHeight: '12px',
  },
  // Centred on the corner by the machine, so the mark is in the quarter that is over the crop.
  corner: {
    'width': '28px',
    'height': '28px',
    '::before': {
      position: 'absolute',
      boxSizing: 'border-box',
      width: '14px',
      height: '14px',
      content: '""',
      borderWidth: 0,
      borderStyle: 'solid',
      borderColor: 'white',
    },
  },
  nw: {
    '::before': {
      right: 0,
      bottom: 0,
      borderTopWidth: '3px',
      borderLeftWidth: '3px',
    },
  },
  ne: {
    '::before': {
      bottom: 0,
      left: 0,
      borderTopWidth: '3px',
      borderRightWidth: '3px',
    },
  },
  sw: {
    '::before': {
      top: 0,
      right: 0,
      borderBottomWidth: '3px',
      borderLeftWidth: '3px',
    },
  },
  se: {
    '::before': {
      top: 0,
      left: 0,
      borderRightWidth: '3px',
      borderBottomWidth: '3px',
    },
  },
  zoom: {
    width: '100%',
    maxWidth: '280px',
  },
});
