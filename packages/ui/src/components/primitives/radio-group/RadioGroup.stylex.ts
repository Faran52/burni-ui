import { ramp } from '@internal/ramp/Ramp.stylex.ts';
import * as stylex from '@stylexjs/stylex';

// The hidden input carries Zag's own visually-hidden style, so nothing here positions it.
export const styles = stylex.create({
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    alignItems: 'flex-start',
  },
  root: {
    display: 'grid',
    gap: '10px',
    justifyItems: 'start',
  },
  horizontal: {
    gridAutoFlow: 'column',
    gridAutoColumns: 'max-content',
    gap: '18px',
    alignItems: 'center',
  },
  item: {
    'display': 'inline-flex',
    'gap': '9px',
    'alignItems': 'flex-start',
    'cursor': 'pointer',
    'userSelect': 'none',
    'WebkitTapHighlightColor': 'transparent',
    '--burni-radio-name-color': {
      'default': 'initial',
      ':hover': 'var(--foreground)',
    },
    '--burni-radio-dot-shadow': {
      'default': 'initial',
      ':hover': 'var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .26)',
      ':active': 'var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .32), inset 0 0 0 16px rgb(var(--veil) / .07)',
    },
    '--burni-radio-press': {
      'default': 'initial',
      ':active': 'brightness(.86)',
    },
  },
  itemReadOnly: {
    'cursor': 'default',
    '--burni-radio-name-color': 'initial',
    '--burni-radio-dot-shadow': 'initial',
    '--burni-radio-press': 'initial',
  },
  itemDisabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  dot: {
    '--burni-radio-dot-scale': {
      'default': 0,
      ':is([data-state="checked"])': 1,
    },
    // It grows in on the filled disc, and is gone before the disc is.
    '--burni-radio-dot-clock': {
      'default': 'var(--motion-state)',
      ':is([data-state="checked"])': 'var(--motion-toggle) var(--motion-toggle-ease)',
    },
    'display': 'grid',
    'flex': 'none',
    'placeItems': 'center',
    'width': '16px',
    'height': '16px',
    'marginBlockStart': '1px',
    'backgroundColor': 'var(--sink)',
    '--burni-lit': {
      'default': 'transparent',
      ':is([data-state="checked"])': 'color-mix(in oklab, var(--primary) 78%, #2f3338)',
    },
    '--burni-shade': {
      'default': 'transparent',
      ':is([data-state="checked"])': 'color-mix(in oklab, var(--primary) 72%, #0d1116)',
    },
    'backgroundImage': `linear-gradient(${ramp['--burni-lit']}, ${ramp['--burni-shade']})`,
    'borderRadius': '999px',
    'boxShadow': {
      'default': 'var(--burni-radio-dot-shadow, var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .18))',
      ':is([data-state="checked"])': 'var(--shadow-mark)',
    },
    'filter': {
      'default': null,
      ':is([data-state="checked"])': 'var(--burni-radio-press, none)',
    },
    'transitionProperty': '--burni-lit, --burni-shade, box-shadow, filter',
    'transitionDuration': {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    'transitionTimingFunction': 'var(--motion-ease)',
    'outlineOffset': '2px',
    '::after': {
      content: '""',
      width: '6px',
      height: '6px',
      backgroundColor: '#fff',
      borderRadius: '999px',
      scale: 'var(--burni-radio-dot-scale, 0)',
      transition: {
        'default': 'scale var(--burni-radio-dot-clock)',
        '@media (prefers-reduced-motion: reduce)': 'none',
      },
    },
  },
  dotInvalid: {
    boxShadow: 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
  },
  name: {
    fontSize: 'var(--text-body)',
    lineHeight: 1.45,
    color: 'var(--burni-radio-name-color, var(--foreground-2))',
    transition: {
      'default': 'color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
});
