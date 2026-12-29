import * as stylex from '@stylexjs/stylex';

// On the root, so the toggle can see that the list is open.
export const openMarker = stylex.defineMarker();

export const styles = stylex.create({
  // Relative because the listbox is positioned against it, and stacked because it holds a label
  // above a control, the same as any other field.
  root: {
    position: 'relative',
  },
  toggle: {
    display: 'flex',
    flex: 'none',
    padding: '2px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    borderRadius: 'var(--radius-xs)',
    // An explicit base, because a rotate transition from the initial `none` cannot interpolate
    // and parks at its start value.
    rotate: {
      default: '0deg',
      [stylex.when.ancestor('[data-open]', openMarker)]: '180deg',
    },
    transitionProperty: {
      'default': 'rotate, color',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    transitionDuration: {
      default: 'var(--motion-dismiss)',
      [stylex.when.ancestor('[data-open]', openMarker)]: 'var(--motion-pop)',
    },
    transitionTimingFunction: {
      default: 'var(--motion-ease)',
      [stylex.when.ancestor('[data-open]', openMarker)]: 'var(--motion-pop-ease)',
    },
  },
  // Offering what was typed rather than something that already existed, so it reads quieter than
  // a real match until the eye reaches the text it names.
  create: {
    color: 'var(--muted-foreground)',
  },
});
