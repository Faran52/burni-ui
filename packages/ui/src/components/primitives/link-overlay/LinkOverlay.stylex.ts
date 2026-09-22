import * as stylex from '@stylexjs/stylex';

// A static sibling paints before this pseudo-element, so anything else clickable must be positioned.
export const styles = stylex.create({
  root: {
    'position': 'static',
    'color': 'inherit',
    'textDecorationLine': {
      'default': 'none',
      ':hover': 'underline',
    },
    'textUnderlineOffset': '2px',
    'outlineOffset': '3px',
    '::after': {
      borderRadius: 'inherit',
      content: '""',
      inset: 0,
      position: 'absolute',
      zIndex: 0,
    },
  },
});
