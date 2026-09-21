import * as stylex from '@stylexjs/stylex';

// On the input. `when.descendant` compiles to `:has(.marker:focus-visible)`, so without this the
// box has a focus ring that can never match anything.
export const inputMarker = stylex.defineMarker();

export const styles = stylex.create({
  root: {
    'display': 'inline-flex',
    'gap': '9px',
    'alignItems': 'flex-start',
    'cursor': 'pointer',
    'userSelect': 'none',
    '--lnt-checkbox-box-shadow': {
      'default': 'initial',
      ':hover': 'var(--sink-edge), inset 0 0 0 1px rgb(255 255 255 / .12)',
    },
    '--lnt-checkbox-label-color': {
      'default': 'initial',
      ':hover': 'var(--foreground)',
    },
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  sm: {
    '--lnt-check-size': '14px',
  },
  md: {
    '--lnt-check-size': '16px',
  },
  box: {
    'position': 'relative',
    'display': 'grid',
    'flex': 'none',
    'placeItems': 'center',
    'width': 'var(--lnt-check-size, 16px)',
    'height': 'var(--lnt-check-size, 16px)',
    'marginBlockStart': '1px',
    'background': 'var(--sink)',
    'borderRadius': 'var(--radius-xs)',
    'boxShadow': 'var(--lnt-checkbox-box-shadow, var(--sink-edge))',
    'transition': {
      'default': 'background var(--motion-fast) var(--motion-ease), box-shadow var(--motion-fast) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    '--lnt-check-dash-offset': 'initial',
    '--lnt-check-rect-scale': 'initial',
    'outline': {
      default: 'none',
      [stylex.when.descendant(':focus-visible', inputMarker)]: '2px solid var(--ring)',
    },
    'outlineOffset': '2px',
  },
  boxActive: {
    '--lnt-lit': 'color-mix(in oklab, var(--primary) 78%, var(--accent))',
    '--lnt-shade': 'color-mix(in oklab, var(--primary) 72%, var(--recess))',
    'backgroundImage': 'linear-gradient(var(--lnt-lit), var(--lnt-shade))',
    'boxShadow': 'var(--shadow-mark)',
  },
  boxCheckedMark: {
    '--lnt-check-dash-offset': '0',
  },
  boxIndeterminateMark: {
    '--lnt-check-rect-scale': '1',
  },
  boxInvalid: {
    boxShadow: 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
  },
  input: {
    position: 'absolute',
    inset: 0,
    margin: 0,
    cursor: 'pointer',
    opacity: 0,
  },
  mark: {
    width: '100%',
    height: '100%',
    color: '#fff',
    pointerEvents: 'none',
  },
  label: {
    fontSize: 'var(--text-body)',
    lineHeight: 1.45,
    color: 'var(--lnt-checkbox-label-color, var(--foreground-2))',
  },
  detail: {
    display: 'block',
    marginBlockStart: '2px',
    fontSize: 'var(--text-figure)',
    color: 'var(--faint)',
  },
});
