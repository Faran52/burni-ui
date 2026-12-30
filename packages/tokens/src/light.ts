import type { ColourToken } from './colour.ts';
import type { ScaleToken } from './scale.ts';

// The same roles by daylight. What is not here is the same in both: the accent, the type, the corners, the clocks.
type LightToken = Exclude<ColourToken, 'primary'
  | 'primary-foreground'
  | 'ring'
  | 'ok'
  | 'destructive'
  | 'syntax-sign'>
  | Extract<ScaleToken, `shadow-${string}`
  | 'scrim'
  | 'rim'
  | 'rim-lens'
  | 'glass'
  | 'glass-sat'
  | 'glass-lift'>;

const EDGE = 'inset 0 0 0 1px rgb(0 0 0 / .08)';

export const light = {
  'background': '#f4f5f7',
  'chrome': '#f4f5f7',
  'sidebar': '#eceef1',
  'card': '#ffffff',
  'popover': '#ffffff',
  'muted': '#eceef1',
  'accent': '#e4e7eb',
  'raised': '#c3c9d0',
  'recess': '#dde1e6',
  'border': '#d6dadf',
  'input': '#cdd2d8',
  'hair': '#e6e9ec',
  'foreground': '#1b1e22',
  'foreground-2': '#3a4048',
  'muted-foreground': '#59606a',
  'faint': '#868d96',
  'dim': '#a8aeb6',
  'primary-text': 'color-mix(in oklab, var(--primary) 86%, #000)',
  'ok-text': 'color-mix(in oklab, var(--ok) 70%, #000)',
  'warn': '#855300',
  'destructive-text': 'color-mix(in oklab, var(--destructive) 86%, #000)',
  'syntax-keyword': '#6529bd',
  'syntax-class': '#1f5fbf',
  'syntax-property': '#0b6a94',
  'syntax-entity': '#0b7265',
  'syntax-string': '#37620e',
  'syntax-comment': '#5b626b',
  'mark': '#ffffff',
  'sink': 'rgb(0 0 0 / .035)',
  'sink-deep': 'rgb(0 0 0 / .065)',
  'veil': '0 0 0',
  'lift': '#000',
  'glass': 'rgb(248 248 249)',
  'glass-sat': 'calc(190% - 140% * max(0, var(--glass-clear) - .5))',
  'glass-lift': 'calc(1.15 - .3 * max(0, var(--glass-clear) - .5))',
  'scrim': 'rgb(0 0 0 / .16)',
  'shadow-raised': `inset 0 1px 0 rgb(255 255 255 / .8), ${EDGE},
    0 1px 1px rgb(0 0 0 / .06), 0 2px 5px rgb(0 0 0 / .06)`,
  'shadow-pressed': `inset 0 1px 2px rgb(0 0 0 / .1), ${EDGE}`,
  'shadow-panel': '0 0 0 .5px rgb(0 0 0 / .3), 0 2px 6px rgb(0 0 0 / .05), 0 10px 32px rgb(0 0 0 / .13)',
  'shadow-sheet': `${EDGE}, 0 10px 28px rgb(0 0 0 / .12)`,
  'shadow-mark': `${EDGE}, 0 1px 1px rgb(0 0 0 / .1)`,
  'shadow-card': `${EDGE}, 0 1px 2px rgb(0 0 0 / .05), 0 4px 14px rgb(0 0 0 / .05)`,
  'shadow-card-lift': `${EDGE}, 0 1px 2px rgb(0 0 0 / .07), 0 8px 22px rgb(0 0 0 / .09)`,
  'shadow-card-press': `inset 0 1px 2px rgb(0 0 0 / .08), ${EDGE}`,
  'shadow-thumb': '0 0 0 .5px rgb(0 0 0 / .12), 0 1px 1px rgb(0 0 0 / .1), 0 2px 5px rgb(0 0 0 / .14)',
  'shadow-lens': '0 0 0 .5px transparent, 0 5px 7px rgb(0 0 0 / .12)',
  'rim':
    'inset 0 .5px 0 rgb(255 255 255 / .95), inset 0 1px 1.5px rgb(255 255 255 / .95), '
    + 'inset 0 -.75px .5px rgb(255 255 255 / .8), inset 0 0 5px rgb(255 255 255 / .45)',
  'rim-lens':
    'linear-gradient(90deg, rgb(0 0 0 / .42), rgb(0 0 0 / .24) 28%, rgb(0 0 0 / .24) 72%, rgb(0 0 0 / .42))',
} as const satisfies Readonly<Record<LightToken, string>>;
